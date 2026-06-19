package com.portfolio.projapi.Controllers;

import java.util.List;
import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.portfolio.projapi.Models.EntityClasseFinanceira;
import com.portfolio.projapi.Models.EntityRubrica;
import com.portfolio.projapi.Repositories.ClasseFinanceiraRepository;
import com.portfolio.projapi.Repositories.RubricaRepository;

@RestController
@RequestMapping(value = "/classefinanceira")
public class ClasseFinanceiraController {
    
    @Autowired
    private ClasseFinanceiraRepository classeFinanceiraRepository;

    @Autowired
    private RubricaRepository rubricaRepository;

    @GetMapping()
    public List<EntityClasseFinanceira> findClasseFinanceira(){
        return classeFinanceiraRepository.findAll();
    }

    @PostMapping()
    public void saveClasseFinanceira(@RequestBody EntityClasseFinanceira entityClasseFinanceira, @RequestParam Integer rubricaid){
        EntityRubrica entityRubrica = rubricaRepository.getReferenceById(rubricaid);
        entityClasseFinanceira.setRubrica(entityRubrica);
        classeFinanceiraRepository.save(entityClasseFinanceira);
    }

    @PatchMapping(value = "/{id}")
    public EntityClasseFinanceira updateClasseFinanceira(@PathVariable Integer id, @RequestBody EntityClasseFinanceira body) {
        EntityClasseFinanceira cf = classeFinanceiraRepository.getReferenceById(id);
        if (body.getName() != null) cf.setName(body.getName());
        if (body.getCode() != null) cf.setCode(body.getCode());
        return classeFinanceiraRepository.save(cf);
    }

}