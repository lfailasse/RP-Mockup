package com.portfolio.projapi.Controllers;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.portfolio.projapi.Models.EntityProjects;
import com.portfolio.projapi.Repositories.ProjectsRepository;

@RestController
@RequestMapping(value = "/projects")
public class ProjectsController {

    @Autowired
    private ProjectsRepository projectsRepository;

    @GetMapping()
    public List<EntityProjects> findAll() {
        return projectsRepository.findAll();
    }
    
    @GetMapping(value = "/{projectid}")
    public EntityProjects findById(@PathVariable Integer projectid){
        return projectsRepository.getReferenceById(projectid);
    }

    @PostMapping()
    public EntityProjects saveEntityProjects(@RequestBody EntityProjects entityProjects) {
        return projectsRepository.save(entityProjects);
    }

    @PatchMapping(value = "/{id}")
    public EntityProjects updateProject(@PathVariable Integer id, @RequestBody EntityProjects body) {
        EntityProjects project = projectsRepository.getReferenceById(id);
        if (body.getName() != null) project.setName(body.getName());
        return projectsRepository.save(project);
    }

    @DeleteMapping()
    public void deleEntityProjects(@RequestParam Integer id) {
        projectsRepository.deleteById(id);
    }

}
