package com.infosys.ai_prediction_service.config;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
public class PredictionWebSocketHandler extends TextWebSocketHandler {

    private static final Logger LOGGER = LoggerFactory.getLogger(PredictionWebSocketHandler.class);
    private static final List<WebSocketSession> SESSIONS = new CopyOnWriteArrayList<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        LOGGER.info("New WebSocket connection established: sessionID={}", session.getId());
        SESSIONS.add(session);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        LOGGER.info("WebSocket connection closed: sessionID={}, status={}", session.getId(), status);
        SESSIONS.remove(session);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        // Echo or ignore incoming messages
        LOGGER.info("Received message from WebSocket client: {}", message.getPayload());
    }

    public void broadcastPrediction(String payload) {
        LOGGER.info("Broadcasting live prediction payload to {} connected WebSocket clients...", SESSIONS.size());
        TextMessage message = new TextMessage(payload);
        for (WebSocketSession session : SESSIONS) {
            if (session.isOpen()) {
                try {
                    session.sendMessage(message);
                } catch (IOException e) {
                    LOGGER.error("Failed to send WebSocket message to sessionID={}", session.getId(), e);
                    SESSIONS.remove(session);
                }
            } else {
                SESSIONS.remove(session);
            }
        }
    }
}
