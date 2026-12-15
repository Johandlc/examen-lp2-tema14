package com.itq.examen.reservacancha.soap;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlType;

import java.math.BigDecimal;

/** Objeto que viaja dentro del mensaje SOAP (JAXB lo convierte a XML). */
@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(name = "reservaCancha", propOrder = {
        "id", "codigo", "clienteNombre", "telefono", "fecha", "hora", "estado", "canchaNombre", "precioHora"})
public class ReservaCanchaSoapDto {

    private Long id;
    private String codigo;
    private String clienteNombre;
    private String telefono;
    private String fecha;
    private Integer hora;
    private String estado;
    private String canchaNombre;
    private BigDecimal precioHora;

    public ReservaCanchaSoapDto() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getClienteNombre() { return clienteNombre; }
    public void setClienteNombre(String clienteNombre) { this.clienteNombre = clienteNombre; }
    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }
    public String getFecha() { return fecha; }
    public void setFecha(String fecha) { this.fecha = fecha; }
    public Integer getHora() { return hora; }
    public void setHora(Integer hora) { this.hora = hora; }
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    public String getCanchaNombre() { return canchaNombre; }
    public void setCanchaNombre(String canchaNombre) { this.canchaNombre = canchaNombre; }
    public BigDecimal getPrecioHora() { return precioHora; }
    public void setPrecioHora(BigDecimal precioHora) { this.precioHora = precioHora; }
}
