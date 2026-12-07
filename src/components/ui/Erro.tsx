interface ErroProps {
  mensagem: string;
}

function Erro({ mensagem }: ErroProps) {
  return (
    <p role="alert" className="form-error">
      {mensagem}
    </p>
  );
}

export default Erro;
