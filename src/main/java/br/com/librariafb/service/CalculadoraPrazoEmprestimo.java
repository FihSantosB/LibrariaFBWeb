package br.com.librariafb.service;

import org.springframework.stereotype.Component;

@Component
public class CalculadoraPrazoEmprestimo {

    private static final int PRAZO_PADRAO = 7;
    private static final int PRAZO_CURTO = 5;

    public int calcularPrazoEmDias(String tipoItem) {

        if (tipoItem == null || tipoItem.isBlank()) {
            return PRAZO_PADRAO;
        }

        String tipoNormalizado =
                tipoItem.trim().toUpperCase();

        if (tipoNormalizado.contains("REVISTA")
                || tipoNormalizado.contains("HQ")) {

            return PRAZO_CURTO;
        }

        return PRAZO_PADRAO;
    }
}