package com.portfolio.projapi.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.portfolio.projapi.Models.EntityClassificacao;
import com.portfolio.projapi.Repositories.ClassificacaoRepository;

@RestController
@RequestMapping(value = "/classificacao")
public class ClassificacaoController {
 
    @Autowired
    private ClassificacaoRepository classificacaoRepository;

    @GetMapping()
    public List<EntityClassificacao> findAll() {
        return classificacaoRepository.findAll();
    }

    @PostMapping()
    public EntityClassificacao saveEntityClassificacao(@RequestBody EntityClassificacao entityProjects) {
        return classificacaoRepository.save(entityProjects);
    }

    @DeleteMapping()
    public void deleEntityClassificacao(@RequestParam Integer id) {
        classificacaoRepository.deleteById(id);
    }

}
 