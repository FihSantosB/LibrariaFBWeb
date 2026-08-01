package br.com.librariafb.repository;

import br.com.librariafb.model.Item;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemRepository
        extends JpaRepository<Item, Long> {

    List<Item> findByTituloContainingIgnoreCase(String titulo);
}