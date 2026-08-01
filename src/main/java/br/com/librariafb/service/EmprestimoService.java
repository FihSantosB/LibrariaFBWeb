package br.com.librariafb.service;

import br.com.librariafb.dto.EmprestimoRequest;
import br.com.librariafb.model.Emprestimo;
import br.com.librariafb.model.Item;
import br.com.librariafb.repository.EmprestimoRepository;
import br.com.librariafb.repository.ItemRepository;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class EmprestimoService {

    private final EmprestimoRepository
            emprestimoRepository;

    private final ItemRepository itemRepository;

    private final CalculadoraPrazoEmprestimo
            calculadoraPrazo;

    public EmprestimoService(
            EmprestimoRepository emprestimoRepository,
            ItemRepository itemRepository,
            CalculadoraPrazoEmprestimo calculadoraPrazo) {

        this.emprestimoRepository =
                emprestimoRepository;

        this.itemRepository = itemRepository;
        this.calculadoraPrazo = calculadoraPrazo;
    }

    public List<Emprestimo> listarTodos() {
        return emprestimoRepository
                .findAllByOrderByIdDesc();
    }

    public long contarAtivos() {
        return emprestimoRepository
                .countByStatusIgnoreCase("ATIVO");
    }

    @Transactional
    public Emprestimo registrar(
            EmprestimoRequest dados) {

        Item item = itemRepository
                .findById(dados.getItemId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Item não encontrado."
                        )
                );

        if (item.getQuantidade() == null
                || item.getQuantidade() <= 0) {

            throw new IllegalStateException(
                    "O item não está disponível."
            );
        }

        LocalDateTime dataEmprestimo =
                LocalDateTime.now();

        int prazo = calculadoraPrazo
                .calcularPrazoEmDias(item.getTipo());

        Emprestimo emprestimo =
                new Emprestimo();

        emprestimo.setUsuario(
                dados.getUsuario().trim()
        );

        emprestimo.setItemId(item.getId());
        emprestimo.setItemTitulo(item.getTitulo());

        emprestimo.setDataEmprestimo(
                dataEmprestimo
        );

        emprestimo.setDataPrevista(
                dataEmprestimo.plusDays(prazo)
        );

        emprestimo.setStatus("ATIVO");

        item.setQuantidade(
                item.getQuantidade() - 1
        );

        itemRepository.save(item);

        return emprestimoRepository.save(
                emprestimo
        );
    }

    @Transactional
    public Emprestimo devolver(Long id) {

        Emprestimo emprestimo =
                emprestimoRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Empréstimo não encontrado."
                                )
                        );

        if (!"ATIVO".equalsIgnoreCase(
                emprestimo.getStatus())) {

            throw new IllegalStateException(
                    "O empréstimo já foi finalizado."
            );
        }

        Item item = itemRepository
                .findById(emprestimo.getItemId())
                .orElseThrow(() ->
                        new IllegalStateException(
                                "O item associado não foi encontrado."
                        )
                );

        item.setQuantidade(
                item.getQuantidade() + 1
        );

        emprestimo.setStatus("DEVOLVIDO");

        emprestimo.setDataDevolucao(
                LocalDateTime.now()
        );

        itemRepository.save(item);

        return emprestimoRepository.save(
                emprestimo
        );
    }
}