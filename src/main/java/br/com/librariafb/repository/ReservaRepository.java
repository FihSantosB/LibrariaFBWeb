package br.com.librariafb.repository;

import br.com.librariafb.model.Reserva;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReservaRepository
        extends JpaRepository<Reserva, Long> {

    List<Reserva> findAllByOrderByIdDesc();

    boolean existsByUsuarioIgnoreCaseAndItemIdAndStatusIgnoreCase(
            String usuario,
            Long itemId,
            String status
    );

    long countByStatusIgnoreCase(String status);
}