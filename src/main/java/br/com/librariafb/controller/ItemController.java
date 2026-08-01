package br.com.librariafb.controller;

import br.com.librariafb.model.Item;
import br.com.librariafb.repository.ItemRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
@RequestMapping("/api/itens")
public class ItemController {

    private final ItemRepository itemRepository;

    public ItemController(ItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    @GetMapping
    public List<Item> listar(
            @RequestParam(
                    required = false,
                    defaultValue = "")
            String titulo) {

        if (titulo.isBlank()) {
            return itemRepository.findAll();
        }

        return itemRepository
                .findByTituloContainingIgnoreCase(titulo);
    }

    @PostMapping
    public ResponseEntity<Item> cadastrar(
            @Valid @RequestBody Item item) {

        item.setId(null);

        Item itemSalvo =
                itemRepository.save(item);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(itemSalvo);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id) {

        if (!itemRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        itemRepository.deleteById(id);

        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/total")
    public Map<String, Long> contarItens() {

        return Map.of(
                "total",
                itemRepository.count()
        );
    }
}