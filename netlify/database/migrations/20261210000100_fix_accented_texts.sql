-- Corrige palavras sem acento nos textos que já estão no banco do site.

UPDATE site_documents AS doc
SET data = doc.data || fixes.patch, updated_at = NOW()
FROM (
  SELECT jsonb_object_agg(key, value) AS patch
  FROM (VALUES
    ('heroSubtitle', 'Quem tem a estrutura certa, navega com mais tranquilidade. O GrupoTrevisan é o parceiro de outsourcing de equipamentos ideal para a sua operação.'),
    ('heroCta', 'Conte com nossas soluções'),
    ('textSegmentsLead', 'Soluções completas para sua empresa, seja qual for a área de atuação'),
    ('textProductsLead', 'Equipamentos prontos para a operação da sua empresa, com suporte e gestão incluídos.'),
    ('textContactTitle', 'Conheça nossas soluções e fale com nossos especialistas'),
    ('textContactLead', 'Queremos te ajudar a solucionar os desafios na gestão de equipamentos de TI e tornar o seu dia a dia ainda mais simples. Vamos conversar?'),
    ('textFormPillars', 'Impressoras e Multifuncionais\nNotebooks e Desktops\nSmartphones e Tablets\nImpressoras Térmicas e Coletores\nVideoconferência'),
    ('textFormConsent', 'Concordo em receber conteúdo educacional e promocional relacionado aos produtos e serviços.'),
    ('textFooterSolutions', 'Soluções'),
    ('textPrivacy', 'Política de privacidade'),
    ('textQuote', 'Solicite um orçamento'),
    ('textSellerArea', 'Área do vendedor')
  ) AS t(key, value)
) AS fixes
WHERE doc.collection = 'settings' AND doc.id = '_singleton';

UPDATE site_documents AS doc
SET data = (
  SELECT jsonb_agg(
    CASE elem->>'id'
      WHEN 'g1' THEN elem || '{"title":"Logística","description":"Do backoffice à entrega, passando pelo warehouse e o carregamento, automatize seus processos logísticos."}'::jsonb
      WHEN 'g2' THEN elem || '{"title":"Educação"}'::jsonb
      WHEN 'g3' THEN elem || '{"title":"Saúde","description":"Tecnologia completa para clínicas, hospitais e laboratórios, da equipe médica ao backoffice."}'::jsonb
      WHEN 'g5' THEN elem || '{"title":"Indústria","description":"Transforme as etapas de produção do backoffice ao recebimento e expedição."}'::jsonb
      WHEN 'g6' THEN elem || '{"title":"Governo","description":"Atendimento às demandas mais complexas com outsourcing para instituições públicas."}'::jsonb
      ELSE elem
    END
    ORDER BY ord
  )
  FROM jsonb_array_elements(doc.data) WITH ORDINALITY AS t(elem, ord)
)
WHERE doc.collection = 'segments' AND doc.id = '_singleton' AND jsonb_typeof(doc.data) = 'array';

UPDATE site_documents AS doc
SET data = (
  SELECT jsonb_agg(
    CASE elem->>'id'
      WHEN 's1' THEN elem || '{"description":"Agilidade e controle para imprimir, digitalizar e gerenciar documentos, com toda segurança e proteção de dados."}'::jsonb
      WHEN 's2' THEN elem || '{"description":"Conecte sua equipe com a locação de smartphones e tablets configurados para o seu negócio."}'::jsonb
      WHEN 's3' THEN elem || '{"description":"Solução de locação de notebooks e computadores, com todo suporte para otimizar os processos."}'::jsonb
      WHEN 's4' THEN elem || '{"title":"Impressoras Térmicas e Coletores","description":"Equipamentos robustos para facilitar o acesso às informações em qualquer ambiente."}'::jsonb
      ELSE elem
    END
    ORDER BY ord
  )
  FROM jsonb_array_elements(doc.data) WITH ORDINALITY AS t(elem, ord)
)
WHERE doc.collection = 'solutions' AND doc.id = '_singleton' AND jsonb_typeof(doc.data) = 'array';
