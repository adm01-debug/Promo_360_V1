// @vitest-environment node
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { conferirMigration, conferirPasta } from './verificar-migrations'

const NOME = '20261223120000_exemplo.sql'
const pasta = (nome: string) => fileURLToPath(new URL(`./__fixtures__/${nome}`, import.meta.url))

describe('verificar-migrations (conferência estática)', () => {
  it('aprova a migration de exemplo com RLS, grant, policy e search_path', () => {
    expect(conferirPasta(pasta('migrations-em-ordem'))).toEqual({ arquivos: 1, problemas: [] })
  })

  it('reprova a migration de exemplo sem RLS, sem grant e sem policy', () => {
    const { problemas } = conferirPasta(pasta('migrations-sem-rls'))
    expect(problemas.map((p) => p.problema)).toEqual([
      'tabela "exemplo.sem_protecao" sem `enable row level security` no mesmo arquivo',
      'tabela "exemplo.sem_protecao" sem `grant` no mesmo arquivo',
      'tabela "exemplo.sem_protecao" sem `create policy` no mesmo arquivo',
    ])
  })

  it('reprova nome de arquivo fora do padrão', () => {
    expect(conferirMigration('2026_tabela.sql', '')).toHaveLength(1)
    expect(conferirMigration('20261223120000_Tabela.sql', '')).toHaveLength(1)
    expect(conferirMigration(NOME, '')).toEqual([])
  })

  it('reprova objeto em public ou sem esquema', () => {
    expect(conferirMigration(NOME, 'create view public.v as select 1;')).toEqual([
      'view "public.v" no esquema public: use um esquema da espinha',
    ])
    expect(conferirMigration(NOME, 'create or replace function f() returns int language sql as $$ select 1; $$;')).toEqual([
      'function "f" sem esquema: cairia em public; escreva esquema.nome',
    ])
  })

  it('reprova SECURITY DEFINER sem search_path vazio e aceita com ele', () => {
    const funcao = (opcoes: string) =>
      `create function api.f() returns int language sql security definer ${opcoes} as $corpo$ select 1; $corpo$;`
    expect(conferirMigration(NOME, funcao(''))).toEqual(["\"api.f\" é SECURITY DEFINER sem `set search_path = ''`"])
    expect(conferirMigration(NOME, funcao('set search_path = public'))).toHaveLength(1)
    expect(conferirMigration(NOME, funcao("set search_path = ''"))).toEqual([])
  })

  it('não se confunde com comentário nem com grant de outra tabela', () => {
    const sql = `
      create table medida.a (id int);
      -- alter table medida.a enable row level security;
      grant select on medida.ab to authenticated;
      create policy p on medida.ab for select using (true);
    `
    expect(conferirMigration(NOME, sql)).toHaveLength(3)
  })

  it('não trata os irmãos *.verify.sql como migration', () => {
    const { arquivos, problemas } = conferirPasta(fileURLToPath(new URL('../supabase/migrations', import.meta.url)))
    expect(problemas).toEqual([])
    expect(arquivos).toBeGreaterThan(0)
    expect(arquivos).toBe(
      readdirSync(fileURLToPath(new URL('../supabase/migrations', import.meta.url))).filter((n) => n.endsWith('.verify.sql'))
        .length,
    )
  })
})
