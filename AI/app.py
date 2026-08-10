import os
import time
import logging
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from prediction import AIModelManager

# Set up logging configuration
logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] %(levelname)s in %(module)s: %(message)s'
)
logger = logging.getLogger("MediSphere_AI_Flask")

app = Flask(__name__)
# Enable CORS for all routes
CORS(app)

# Load configuration via environment variables
PORT = int(os.environ.get("PORT", 5000))
HOST = os.environ.get("HOST", "0.0.0.0")

# Instantiate AI manager
model_manager = AIModelManager.get_instance()

@app.before_request
def log_request_info():
    request.start_time = time.time()
    # Log incoming request ID if present
    request_id = request.headers.get("X-Request-ID", "N/A")
    logger.info(f"Incoming request {request.method} {request.path} [Request ID: {request_id}]")

@app.after_request
def log_response_info(response):
    if hasattr(request, 'start_time'):
        latency = (time.time() - request.start_time) * 1000
        request_id = request.headers.get("X-Request-ID", "N/A")
        logger.info(f"Completed request {request.method} {request.path} in {latency:.2f} ms [Request ID: {request_id}]")
    return response

@app.route('/predict/cvd', methods=['POST'])
def predict_cvd_route():
    try:
        data = request.get_json(silent=True)
        if not data:
            return jsonify({"error": "Invalid request, missing JSON payload"}), 400
            
        result = model_manager.predict_cvd(data)
        return jsonify(result), 200
    except FileNotFoundError as fnf:
        logger.error(f"Prediction failed: {fnf}")
        return jsonify({"error": "AI models are currently training or unavailable on server."}), 503
    except Exception as e:
        logger.error(f"Prediction failed: {e}", exc_info=True)
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500

@app.route('/predict/diabetes', methods=['POST'])
def predict_diabetes_route():
    try:
        data = request.get_json(silent=True)
        if not data:
            return jsonify({"error": "Invalid request, missing JSON payload"}), 400
            
        result = model_manager.predict_diabetes(data)
        return jsonify(result), 200
    except FileNotFoundError as fnf:
        logger.error(f"Prediction failed: {fnf}")
        return jsonify({"error": "AI models are currently training or unavailable on server."}), 503
    except Exception as e:
        logger.error(f"Prediction failed: {e}", exc_info=True)
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500

@app.route('/predict/both', methods=['POST'])
def predict_both_route():
    try:
        data = request.get_json(silent=True)
        if not data:
            return jsonify({"error": "Invalid request, missing JSON payload"}), 400
            
        result = model_manager.predict_both(data)
        return jsonify(result), 200
    except FileNotFoundError as fnf:
        logger.error(f"Prediction failed: {fnf}")
        return jsonify({"error": "AI models are currently training or unavailable on server."}), 503
    except Exception as e:
        logger.error(f"Prediction failed: {e}", exc_info=True)
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500

@app.route('/anomaly/detect', methods=['POST'])
def anomaly_detect_route():
    try:
        data = request.get_json(silent=True) or {}
        result = model_manager.detect_anomaly(data)
        return jsonify(result), 200
    except Exception as e:
        logger.error(f"Anomaly detection failed: {e}", exc_info=True)
        return jsonify({"error": f"Anomaly detection failed: {str(e)}"}), 500

@app.route('/health', methods=['GET'])
def health_route():
    # Health checks that verify lazy loading/warmup status and GPU details
    import tensorflow as tf
    gpus = tf.config.list_physical_devices('GPU')
    
    status = {
        "status": "UP",
        "timestamp": time.time(),
        "model_loaded": model_manager.initialized,
        "gpu_available": len(gpus) > 0,
        "gpu_devices": [str(g) for g in gpus],
        "model_version": model_manager.model_version
    }
    
    # Trigger loading/warming up in a non-blocking way if not initialized
    if not model_manager.initialized:
        try:
            model_manager.initialize()
            status["model_loaded"] = True
        except Exception as e:
            logger.warning(f"Lazy model initialization postponed or failed on health check: {e}")
            status["status"] = "DEGRADED"
            status["error"] = str(e)
            
    return jsonify(status), 200

@app.route('/model/info', methods=['GET'])
def model_info_route():
    # Load metadata and training metrics files
    metadata_path = os.path.join(model_manager.model_dir, "metadata.json")
    metrics_path = os.path.join(model_manager.model_dir, "training_metrics.json")
    
    info = {
        "version": model_manager.model_version,
        "metadata": None,
        "metrics": None
    }
    
    if os.path.exists(metadata_path):
        with open(metadata_path, "r") as f:
            info["metadata"] = json.load(f)
            
    if os.path.exists(metrics_path):
        with open(metrics_path, "r") as f:
            info["metrics"] = json.load(f)
            
    if info["metadata"] is None and info["metrics"] is None:
        return jsonify({"error": "Model training information not found."}), 404
        
    return jsonify(info), 200

@app.route('/model/charts/<filename>', methods=['GET'])
def get_model_chart(filename):
    model_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")
    return send_from_directory(model_dir, filename)

if __name__ == '__main__':
    logger.info(f"Starting Flask AI Prediction Server on port {PORT}...")
    app.run(host=HOST, port=PORT, debug=False)
