// Patient name pools (PLT-229): common pt-BR given names by sex and age group, and common surnames. Each shift
// draws a name per patient from them (src/game/names.js). Combinations are invented: no real people.
// Groups follow the names popular in each generation: child (under 18), adult (18 to 49), older (50 and up).

export const GIVEN_NAMES = {
  M: {
    child: ['Miguel', 'Arthur', 'Gael', 'Heitor', 'Theo', 'Davi', 'Gabriel', 'Bernardo', 'Samuel', 'João Miguel',
      'Enzo', 'Pedro Henrique', 'Lorenzo', 'Benjamin', 'Matheus', 'Lucas', 'Nicolas', 'Joaquim', 'Gustavo', 'Rafael',
      'Bryan', 'Kauã', 'Isaac', 'Vicente', 'Benício', 'Murilo', 'Anthony', 'Pietro', 'Lucca', 'Cauã'],
    adult: ['Thiago', 'Rodrigo', 'Felipe', 'Bruno', 'Leandro', 'Diego', 'André', 'Marcelo', 'Fábio', 'Anderson',
      'Alexandre', 'Ricardo', 'Daniel', 'Eduardo', 'Leonardo', 'Vinícius', 'Rafael', 'Gustavo', 'Fernando', 'Márcio',
      'Wesley', 'Jefferson', 'Renato', 'Igor', 'Caio', 'Douglas', 'Luiz Fernando', 'Robson', 'Everton', 'Diogo'],
    older: ['José', 'João', 'Antônio', 'Francisco', 'Carlos', 'Paulo', 'Pedro', 'Luiz', 'Sebastião', 'Raimundo',
      'Manoel', 'Geraldo', 'Benedito', 'Severino', 'José Carlos', 'Antônio Carlos', 'Jorge', 'Valdir', 'Osvaldo',
      'Joaquim', 'Edson', 'Roberto', 'Sérgio', 'Ademir', 'Nelson', 'Luiz Carlos', 'Expedito', 'Lourival',
      'Raimundo Nonato', 'Waldemar'],
  },
  F: {
    child: ['Helena', 'Alice', 'Laura', 'Maria Alice', 'Valentina', 'Heloísa', 'Maria Clara', 'Maria Cecília',
      'Lorena', 'Lívia', 'Manuela', 'Sophia', 'Isabella', 'Cecília', 'Maitê', 'Elisa', 'Antonella', 'Lara',
      'Maria Júlia', 'Beatriz', 'Ana Luiza', 'Yasmin', 'Emanuelly', 'Ana Júlia', 'Giovanna', 'Agatha', 'Esther',
      'Rebeca', 'Eloá', 'Kamilly'],
    adult: ['Juliana', 'Fernanda', 'Patrícia', 'Aline', 'Camila', 'Amanda', 'Bruna', 'Jéssica', 'Letícia', 'Vanessa',
      'Tatiane', 'Priscila', 'Daniela', 'Renata', 'Simone', 'Luana', 'Carolina', 'Natália', 'Larissa', 'Gabriela',
      'Michele', 'Ana Paula', 'Kelly', 'Débora', 'Raquel', 'Viviane', 'Cristiane', 'Bianca', 'Thaís', 'Adriana'],
    older: ['Maria', 'Ana', 'Francisca', 'Antônia', 'Raimunda', 'Maria das Graças', 'Maria de Lourdes', 'Maria José',
      'Terezinha', 'Sebastiana', 'Rosângela', 'Marlene', 'Aparecida', 'Conceição', 'Fátima', 'Lúcia', 'Sônia',
      'Vera Lúcia', 'Marli', 'Neide', 'Rita', 'Cleusa', 'Irene', 'Zélia', 'Iracema', 'Benedita', 'Luzia',
      'Maria do Carmo', 'Josefa', 'Inês'],
  },
};

// given name + first surname pairs the draw skips: well-known Brazilians (athletes, singers, actors, public figures)
// whose names common pools can rebuild. Not exhaustive; it removes the combinations players would recognize.
export const KNOWN_PEOPLE = ['Thiago Silva', 'Gabriel Barbosa', 'Lucas Lima', 'Daniel Alves', 'Anderson Silva', 'Gustavo Lima',
  'Felipe Melo', 'Douglas Costa', 'Diego Costa', 'Ricardo Teixeira', 'Eduardo Costa', 'Bianca Andrade', 'Débora Nascimento',
  'Rodrigo Santos', 'Marcelo Melo', 'Fábio Santos', 'Renato Gomes', 'Adriana Lima', 'Fernanda Lima', 'Camila Pinto',
  'Rafael Cardoso', 'Thaís Araújo', 'Leandro Castro', 'Igor Gomes', 'Caio Castro', 'Gabriel Martins'];

export const SURNAMES = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Ferreira', 'Costa', 'Rodrigues',
  'Almeida', 'Nascimento', 'Alves', 'Carvalho', 'Araújo', 'Ribeiro', 'Gomes', 'Martins', 'Rocha', 'Barbosa', 'Melo',
  'Cardoso', 'Teixeira', 'Moreira', 'Correia', 'Mendes', 'Nunes', 'Barros', 'Freitas', 'Vieira', 'Monteiro',
  'Batista', 'Campos', 'Pinto', 'Moura', 'Cavalcanti', 'Dias', 'Castro', 'Cunha', 'Andrade', 'Machado'];
