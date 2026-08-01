package br.com.librariafb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class EmprestimoRequest {

    @NotBlank(message = "O nome do usuário é obrigatório.")
    private String usuario;

    @NotNull(message = "O item é obrigatório.")
    private Long itemId;

    public EmprestimoRequest() {
    }

    public String getUsuario() {
        return usuario;
    }

    public void setUsuario(String usuario) {
        this.usuario = usuario;
    }

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
    }
}