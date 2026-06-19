package com.portfolio.projapi.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.portfolio.projapi.Models.EntityRPRecipient;

public interface RPRecipientsRepository extends JpaRepository<EntityRPRecipient, String> {

    EntityRPRecipient findBydocument(String id);

}
