package com.portfolio.projapi.DTOs;

import java.util.ArrayList;
import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.portfolio.projapi.Models.EntityRP;
import com.portfolio.projapi.Models.EntityRPAnexos;
import com.portfolio.projapi.Models.EntityRPItems;

public class RPDTO {

    private EntityRP entityRP;

    private List<EntityRPItems> rpitems = new ArrayList<>();

    private List<Integer> rateioIds = new ArrayList<>();

    public RPDTO() {

    }

    public EntityRP getEntityRP() {
        return entityRP;
    }

    public void setEntityRP(EntityRP entityRP) {
        this.entityRP = entityRP;
    }

    public List<EntityRPItems> getRpitems() {
        return rpitems;
    }

    public void setRpitems(List<EntityRPItems> rpitems) {
        this.rpitems = rpitems;
    }

    public List<Integer> getRateioIds() {
        return rateioIds;
    }

    public void setRateioIds(List<Integer> rateioIds) {
        this.rateioIds = rateioIds;
    }

}
