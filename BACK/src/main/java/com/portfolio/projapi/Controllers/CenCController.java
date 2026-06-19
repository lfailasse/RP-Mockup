package com.portfolio.projapi.Controllers;

import java.util.List;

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

import com.portfolio.projapi.Models.EntityCenC;
import com.portfolio.projapi.Models.EntityProjects;
import com.portfolio.projapi.Repositories.CenCRepository;
import com.portfolio.projapi.Repositories.ProjectsRepository;

@RestController
@RequestMapping(value = "/cenc")
public class CenCController {

    @Autowired
    private CenCRepository cenCRepository;

    @Autowired
    private ProjectsRepository projectsRepository;
    
    @GetMapping()
    public List<EntityCenC> findAll(){
        return cenCRepository.findAll();
    }

    @PostMapping()
    public EntityCenC saveEntityCenC(@RequestBody EntityCenC entityCenC, @RequestParam Integer projectid){
        EntityProjects entityProjects = projectsRepository.getReferenceById(projectid);
        entityCenC.setProject(entityProjects);
        return cenCRepository.save(entityCenC);
    }

    @PatchMapping(value = "/{id}")
    public EntityCenC updateCenC(@PathVariable Integer id, @RequestBody EntityCenC body) {
        EntityCenC cenc = cenCRepository.getReferenceById(id);
        if (body.getName() != null) cenc.setName(body.getName());
        return cenCRepository.save(cenc);
    }

    @DeleteMapping()
    public void deleteEntityCenC(@RequestParam Integer id){
        cenCRepository.deleteById(id);
    }

}
