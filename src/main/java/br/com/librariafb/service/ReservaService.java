package br.com.librariafb.service;

import br.com.librariafb.dto.ReservaRequest;
import br.com.librariafb.model.Item;
import br.com.librariafb.model.Reserva;
import br.com.librariafb.repository.ItemRepository;
import br.com.librariafb.repository.ReservaRepository;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ReservaService {

    private static final int DIAS_DE_RESERVA = 3;

    private final ReservaRepository reservaRepository;
    private final ItemRepository itemRepository;

    public ReservaService(
            ReservaRepository reservaRepository,
            ItemRepository itemRepository) {

        this.reservaRepository = reservaRepository;
        this.itemRepository = itemRepository;
    }

    @Transactional
    public List<Reserva> listarTodas() {
        verificarExpiradas();

        return reservaRepository.findAllByOrderByIdDesc();
    }

    public long contarAtivas() {
        verificarExpiradas();

        return reservaRepository
                .countByStatusIgnoreCase("ATIVA");
    }

    @Transactional
    public Reserva registrar(ReservaRequest dados) {

        Item item = itemRepository
                .findById(dados.getItemId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Item não encontrado."
                        )
                );

        String usuario = dados.getUsuario().trim();

        boolean duplicada = reservaRepository
                .existsByUsuarioIgnoreCaseAndItemIdAndStatusIgnoreCase(
                        usuario,
                        item.getId(),
                        "ATIVA"
                );

        if (duplicada) {
            throw new IllegalStateException(
                    "Este usuário já possui uma reserva "
                    + "ativa para o item."
            );
        }

        LocalDateTime agora = LocalDateTime.now();

        Reserva reserva = new Reserva();

        reserva.setUsuario(usuario);
        reserva.setItemId(item.getId());
        reserva.setItemTitulo(item.getTitulo());
        reserva.setDataReserva(agora);

        reserva.setDataExpiracao(
                agora.plusDays(DIAS_DE_RESERVA)
        );

        reserva.setStatus("ATIVA");

        return reservaRepository.save(reserva);
    }

    @Transactional
    public Reserva cancelar(Long id) {

        Reserva reserva = reservaRepository
                .findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Reserva não encontrada."
                        )
                );

        if (!"ATIVA".equalsIgnoreCase(
                reserva.getStatus())) {

            throw new IllegalStateException(
                    "A reserva não está ativa."
            );
        }

        reserva.setStatus("CANCELADA");

        return reservaRepository.save(reserva);
    }

    private void verificarExpiradas() {

        LocalDateTime agora = LocalDateTime.now();

        List<Reserva> reservas =
                reservaRepository.findAll();

        for (Reserva reserva : reservas) {

            boolean ativa =
                    "ATIVA".equalsIgnoreCase(
                            reserva.getStatus()
                    );

            boolean expirou =
                    agora.isAfter(
                            reserva.getDataExpiracao()
                    );

            if (ativa && expirou) {
                reserva.setStatus("EXPIRADA");
                reservaRepository.save(reserva);
            }
        }
    }
}