select cron.schedule('resumo-8h', '0 11 * * 1-5', 'select alerta.preparar_resumo();');
comment on table alerta.resumo_enviado is 'Um registro por dia do resumo das 8h: enfileirado (com quantas entregas), não enviado por feriado ou sem destinatário. A entrega em si está em alerta.entrega (tipo resumo).';
