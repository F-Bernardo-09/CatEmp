import CabecalhoPublico from "../../components/layout/CabecalhoPublico";
import Rodape from "../../components/layout/Rodape";
import ButtonLink from "../../components/ui/ButtonLink";

function Home() {
  return (
    <div className="page-shell">
      <CabecalhoPublico />

      <main className="page-state max-w-4xl gap-4">
        <span className="rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          Plataforma para Microempreendedoras
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-text sm:text-5xl">
          Sua loja online, com a sua identidade.
        </h1>
        <p className="max-w-2xl text-base text-text-secondary sm:text-lg">
          O CATEMP permite que cada empreendedora tenha seu próprio espaço
          exclusivo de divulgação de produtos e serviços, catálogo organizado e
          atendimento direto pelo WhatsApp.
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <ButtonLink to="/entrar">Acessar painel da loja</ButtonLink>
          <ButtonLink to="/cadastro" variante="secundario">
            Cadastrar com token
          </ButtonLink>
        </div>
      </main>

      <Rodape />
    </div>
  );
}

export default Home;
