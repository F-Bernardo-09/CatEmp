import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router";

import Home from "../pages/publicas/Home";
import Buscar from "../pages/publicas/Buscar";
import Loja from "../pages/publicas/Loja";
import PerfilLojaPublico from "../pages/publicas/PerfilLojaPublico";
import DetalheItem from "../pages/publicas/DetalheItem";
import Entrar from "../pages/publicas/Entrar";
import Cadastro from "../pages/publicas/Cadastro";
import Carrinho from "../pages/publicas/Carrinho";
import CarrinhoPublico from "../pages/publicas/CarrinhoPublico";
import Tokens from "../pages/admin/Tokens";
import PainelInicio from "../pages/painel/PainelInicio";
import PerfilLoja from "../pages/painel/PerfilLoja";
import ItensLista from "../pages/painel/ItensLista";
import Categorias from "../pages/painel/Categorias";
import Temas from "../pages/painel/Temas";
import FormItem from "../components/painel/FormItem";
import NaoEncontrada from "../pages/NaoEncontrada";

import RotaProtegida from "./guards/RotaProtegida";
import RotaAdmin from "./guards/RotaAdmin";
import LayoutLoja from "../components/layout/LayoutLoja";

function RedirecionarRotaLegadaLoja() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();

  if (!slug) return <Navigate to="/" replace />;

  const partes = location.pathname.split("/");
  const caminhoFilho = partes.slice(3).join("/");
  const pathname = `/${slug}${caminhoFilho ? `/${caminhoFilho}` : ""}`;

  return <Navigate to={{ pathname, search: location.search }} replace />;
}

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Institucional e autenticação da plataforma */}
        <Route path="/" element={<Home />} />
        <Route path="/entrar" element={<Entrar />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/carrinho" element={<CarrinhoPublico />} />

        {/* Rotas administrativas e do painel */}
        <Route element={<RotaProtegida />}>
          <Route path="/painel" element={<PainelInicio />} />
          <Route path="/painel/loja" element={<PerfilLoja />} />
          <Route path="/painel/categorias" element={<Categorias />} />
          <Route path="/painel/temas" element={<Temas />} />
          <Route path="/painel/itens" element={<ItensLista />} />
          <Route path="/painel/itens/novo" element={<FormItem />} />
          <Route path="/painel/itens/:id" element={<FormItem />} />
        </Route>

        <Route element={<RotaAdmin />}>
          <Route path="/admin/tokens" element={<Tokens />} />
        </Route>

        <Route path="/:slug" element={<LayoutLoja />}>
          <Route index element={<Loja />} />
          <Route path="buscar" element={<Buscar />} />
          <Route path="carrinho" element={<Carrinho />} />
          <Route path="perfil" element={<PerfilLojaPublico />} />
          <Route path="item/:codigo" element={<DetalheItem />} />
        </Route>

        {/* Os endereços legados são preservados por redirecionamento. */}
        <Route path="/loja/:slug" element={<RedirecionarRotaLegadaLoja />} />
        <Route path="/loja/:slug/*" element={<RedirecionarRotaLegadaLoja />} />

        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
