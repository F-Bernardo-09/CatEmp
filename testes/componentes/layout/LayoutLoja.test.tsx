import { act, fireEvent, render, screen, within } from "@testing-library/react";
import {
  MemoryRouter,
  Route,
  Routes,
  useOutletContext,
} from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LayoutLoja from "../../../src/components/layout/LayoutLoja";
import type { Loja } from "../../../src/schemas/loja";

const mocks = vi.hoisted(() => ({
  buscarLojaPorSlug: vi.fn(),
}));

vi.mock("../../../src/services/lojas", () => ({
  buscarLojaPorSlug: mocks.buscarLojaPorSlug,
}));

const loja: Loja = {
  id: "loja-1",
  usuario_id: "usuario-1",
  nome_comercial: "Minha Loja",
  slug: "minha-loja",
  descricao: null,
  logo_url: null,
  capa_url: null,
  email: null,
  telefone: null,
  whatsapp: "5511999999999",
  bairro: null,
  cidade: null,
  estado: null,
  situacao: "ativa",
  criado_em: "2026-01-01T00:00:00Z",
  atualizado_em: "2026-01-01T00:00:00Z",
};

function PaginaTeste({ titulo }: { titulo: string }) {
  const lojaAtual = useOutletContext<Loja>();
  return (
    <main>
      <h1>{titulo}</h1>
      <p>{lojaAtual.nome_comercial}</p>
    </main>
  );
}

function renderLayout() {
  return render(
    <MemoryRouter initialEntries={["/minha-loja"]}>
      <Routes>
        <Route path="/:slug" element={<LayoutLoja />}>
          <Route index element={<PaginaTeste titulo="Principal" />} />
          <Route path="buscar" element={<PaginaTeste titulo="Busca" />} />
          <Route path="carrinho" element={<PaginaTeste titulo="Carrinho" />} />
          <Route path="perfil" element={<PaginaTeste titulo="Perfil" />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("LayoutLoja", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("mantém cabeçalho e menu montados durante carregamento e navegação", async () => {
    let concluirBusca!: (resultado: Loja | null) => void;
    mocks.buscarLojaPorSlug.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          concluirBusca = resolve;
        }),
    );

    const { container } = renderLayout();
    const cabecalho = container.querySelector(".site-header-loja");
    const menu = screen.getByRole("navigation", {
      name: "Navegação da loja",
    });

    expect(screen.getByRole("status")).toHaveTextContent("Carregando loja...");
    expect(cabecalho).toBeInTheDocument();
    expect(menu).toBeInTheDocument();

    await act(async () => {
      concluirBusca(loja);
    });

    expect(
      await screen.findByRole("heading", { name: "Principal" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Minha Loja - página inicial" }),
    ).toBeInTheDocument();

    fireEvent.click(
      within(menu).getByRole("link", { name: "Busca" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Busca" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".site-header-loja")).toBe(cabecalho);
    expect(screen.getByRole("navigation", { name: "Navegação da loja" })).toBe(
      menu,
    );
    expect(
      within(menu).getByRole("link", { name: "Busca" }),
    ).toHaveAttribute("aria-current", "page");

    fireEvent.click(
      within(menu).getByRole("link", { name: "Perfil" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Perfil" }),
    ).toBeInTheDocument();
    expect(
      within(menu).getByRole("link", { name: "Perfil" }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("mantém o shell durante erro e permite tentar carregar novamente", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.buscarLojaPorSlug
      .mockRejectedValueOnce(new Error("Falha temporária"))
      .mockResolvedValueOnce(loja);

    const { container } = renderLayout();

    expect(
      await screen.findByRole("heading", {
        name: "Não foi possível carregar a loja",
      }),
    ).toBeInTheDocument();
    expect(container.querySelector("main.page-state")).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Navegação da loja" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(
      await screen.findByRole("heading", { name: "Principal" }),
    ).toBeInTheDocument();
    expect(mocks.buscarLojaPorSlug).toHaveBeenCalledTimes(2);
  });
});
