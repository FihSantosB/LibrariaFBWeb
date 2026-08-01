package br.com.librariafb.repository;

import br.com.librariafb.model.Emprestimo;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmprestimoRepository
        extends JpaRepository<Emprestimo, Long> {

    List<Emprestimo> findAllByOrderByIdDesc();

    long countByStatusIgnoreCase(String status);
}