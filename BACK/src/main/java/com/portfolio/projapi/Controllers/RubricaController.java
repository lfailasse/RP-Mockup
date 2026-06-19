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

import com.portfolio.projapi.Models.EntityProjects;
import com.portfolio.projapi.Models.EntityRubrica;
import com.portfolio.projapi.Repositories.ProjectsRepository;
import com.portfolio.projapi.Repositories.RubricaRepository;

@RestController
@RequestMapping(value = "/rubricas")
public class RubricaController {

    @Autowired
    private RubricaRepository rubricaRepository;

    @Autowired
    private ProjectsRepository projectsRepository;
    
    @GetMapping()   
    public List<EntityRubrica> findRubricas(){
        return rubricaRepository.findAll();
    }

    @GetMapping(value = "/{id}")
    public EntityRubrica findById(@PathVariable Integer id){
        return rubricaRepository.getReferenceById(id);
    }

    @PostMapping()
    public void saveRubrica(@RequestBody EntityRubrica entityRubrica, @RequestParam Integer projectid){
        EntityProjects entityProjects = projectsRepository.getReferenceById(projectid);
        entityRubrica.setProject(entityProjects);
        rubricaRepository.save(entityRubrica);
    }

    @PatchMapping(value = "/{id}")
    public EntityRubrica updateRubrica(@PathVariable Integer id, @RequestBody EntityRubrica body) {
        EntityRubrica rubrica = rubricaRepository.getReferenceById(id);
        if (body.getName() != null) rubrica.setName(body.getName());
        if (body.getCode() != null) rubrica.setCode(body.getCode());
        return rubricaRepository.save(rubrica);
    }

}
