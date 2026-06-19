package com.portfolio.projapi.LogService;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.Transient;

@Entity
@Table(name = "systemLog")
public class SystemLog {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "log_id")
    private Integer id;

    @Column(name = "log_user")
    private String user;

    @Column(name = "log_user_name")
    private String userName;

    @Column(name = "log_action")
    private String action;

    @Column(name = "log_rp")
    private String rp;

    @Column(name = "log_error")
    private String error;

    @Column(name = "log_action_history")
    private String actionHistory;

    @Transient
    LocalDateTime horario = LocalDateTime.ofInstant(Instant.now(), ZoneId.of("America/Sao_Paulo"));
    @Column(name = "log_time")
    private String time = horario.format(DateTimeFormatter.ofPattern("dd/MM/yyyy 'às' HH:mm:ss"));

    public SystemLog(){}

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getUser() {
        return user;
    }

    public void setUser(String user) {
        this.user = user;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getRp() {
        return rp;
    }

    public void setRp(String rp) {
        this.rp = rp;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public LocalDateTime getHorario() {
        return horario;
    }

    public void setHorario(LocalDateTime horario) {
        this.horario = horario;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }

    public String getActionHistory() {
        return actionHistory;
    }

    public void setActionHistory(String actionHistory) {
        this.actionHistory = actionHistory;
    }

    

}
