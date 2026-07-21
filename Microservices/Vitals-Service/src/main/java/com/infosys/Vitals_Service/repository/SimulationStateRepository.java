package com.infosys.Vitals_Service.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.infosys.Vitals_Service.model.SimulationState;

@Repository
public interface SimulationStateRepository extends MongoRepository<SimulationState, String> {
}
