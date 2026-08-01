package br.com.librariafb.controller;

import br.com.librariafb.dto.ReservaRequest;
import br.com.librariafb.model.Reserva;
import br.com.librariafb.service.ReservaService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reservas")
public class ReservaController {

    private final ReservaService reservaService;

    public ReservaController(
            ReservaService reservaService) {

        this.reservaService = reservaService;
    }

    @GetMapping
    public List<Reserva> listar() {
        return reservaService.listarTodas();
    }

    @GetMapping("/ativas/total")
    public Map<String, Long> contarAtivas() {

        return Map.of(
                "total",
                reservaService.contarAtivas()
        );
    }

    @PostMapping
    public ResponseEntity<?> registrar(
            @Valid @RequestBody ReservaRequest dados) {

        try {
            Reserva reserva =
                    reservaService.registrar(dados);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(reserva);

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

    @PatchMapping("/{id}/cancelar")
    public ResponseEntity<?> cancelar(
            @PathVariable Long id) {

        try {
            return ResponseEntity.ok(
                    reservaService.cancelar(id)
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