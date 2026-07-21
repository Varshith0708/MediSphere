package com.infosys.Vitals_Service.service;

import java.util.List;
import java.util.Optional;

import com.infosys.Vitals_Service.model.Vitals;

public interface VitalsService {

    Vitals addVitals(Vitals vitals);

    Optional<Vitals> getLatestVitals(String patientId);

    List<Vitals> getVitalsHistory(String patientId);

    String publishVitals(Vitals vitals);

}
