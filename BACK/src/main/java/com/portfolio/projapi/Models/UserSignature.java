package com.portfolio.projapi.Models;

import java.util.UUID;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.Table;

@Entity
@Table(name = "usersignature")
public class UserSignature {
    
    @Id
    @Column(name = "usignature_id")
    private UUID usignatureid;

    @Column(name = "usignature_img")
    private byte[] usignatureimg;

    public UserSignature(){}

    public UUID getUsignatureid() {
        return usignatureid;
    }

    public void setUsignatureid(UUID usignatureid) {
        this.usignatureid = usignatureid;
    }

    public byte[] getUsignatureimg() {
        return usignatureimg;
    }

    public void setUsignatureimg(byte[] usignatureimg) {
        this.usignatureimg = usignatureimg;
    }

    


}
