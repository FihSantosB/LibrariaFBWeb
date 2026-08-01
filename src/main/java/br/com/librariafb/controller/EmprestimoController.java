package br.com.librariafb.controller;

import br.com.librariafb.dto.EmprestimoRequest;
import br.com.librariafb.model.Emprestimo;
import br.com.librariafb.service.EmprestimoService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/emprestimos")
public class EmprestimoController {

    private final EmprestimoService
            emprestimoService;

    public EmprestimoController(
            EmprestimoService emprestimoService) {

        this.emprestimoService =
                emprestimoService;
    }

    @GetMapping
    public List<Emprestimo> listar() {
        return emprestimoService.listarTodos();
    }

    @GetMapping("/ativos/total")
    public Map<String, Long> contarAtivos() {
        return Map.of(
                "total",
                emprestimoService.contarAtivos()
        );
    }

    @PostMapping
    public ResponseEntity<?> registrar(
            @Valid @RequestBody
            EmprestimoRequest dados) {

        try {
            Emprestimo emprestimo =
                    emprestimoService.registrar(dados);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(emprestimo);

        } catch (IllegalArgumentException
                | IllegalStateException erro) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "mensagem",
                            erro.getMessage()
                    ));
        }
    }

    @PatchMapping("/{id}/devolver")
    public ResponseEntity<?> devolver(
            @org.springframework.web.bind.annotation.PathVariable
            Long id) {

        try {
            return ResponseEntity.ok(
                    emprestimoService.devolver(id)
            );

        } catch (IllegalArgumentException
                | IllegalStateException erro) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "mensagem",
                            erro.getMessage()
                    ));
        }
    }
}