package com.itq.examen.reservacancha.soap;

import jakarta.xml.ws.Endpoint;
import org.apache.cxf.Bus;
import org.apache.cxf.jaxws.EndpointImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Publica el servicio en /ws/reservas-cancha  (WSDL: /ws/reservas-cancha?wsdl). */
@Configuration
public class ReservaCanchaSoapConfig {

    @Bean
    public Endpoint reservaCanchaEndpoint(Bus bus, ReservaCanchaSoapServiceImpl impl) {
        EndpointImpl endpoint = new EndpointImpl(bus, impl);
        endpoint.publish("/reservas-cancha");
        return endpoint;
    }
}
