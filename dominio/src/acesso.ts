/** Quem pode ler e escrever o quê, por perfil e por viveiro. */
import type { Colecao, Perfil, PerfilAlmox } from './esquema';
import { escritaEfetiva, type MatrizPermissoes } from './permissoes';

export interface ContextoUsuario {
  id: string;
  /** gestor com acesso a todos os viveiros */
  gestorGeral: boolean;
  /** perfis do usuário em cada viveiro (id do viveiro → perfis) */
  perfisPorViveiro: Record<string, Perfil[]>;
  /** usuário cadastrado como solicitante de mudas */
  solicitante: boolean;
  /** perfil no almoxarifado central (vale em qualquer viveiro) */
  almox?: PerfilAlmox | '';
  /** autoriza os pedidos de material (dado pelo administrador, pessoa por pessoa) */
  almoxAutoriza?: boolean;
  /** tabela de permissões em vigor (sem ela, valem as regras do esquema) */
  permissoes?: MatrizPermissoes;
}

/** Perfis que valem para um registro, considerando o viveiro dele. */
export function perfisPara(ctx: ContextoUsuario, viveiroId?: unknown): Set<Perfil> {
  const s = new Set<Perfil>();
  if (ctx.gestorGeral) s.add('gestor');
  if (ctx.solicitante) s.add('solicitante');
  if (ctx.almox === 'almoxarife' || ctx.almox === 'pede_almox') s.add(ctx.almox);
  if (typeof viveiroId === 'string' && viveiroId) {
    for (const p of ctx.perfisPorViveiro[viveiroId] ?? []) s.add(p);
  } else {
    for (const ps of Object.values(ctx.perfisPorViveiro)) for (const p of ps) s.add(p);
  }
  return s;
}

/** Viveiros que o usuário enxerga. null = todos (gestor geral). */
export function viveirosVisiveis(ctx: ContextoUsuario): string[] | null {
  return ctx.gestorGeral ? null : Object.keys(ctx.perfisPorViveiro);
}

/** Perfis limitados aos próprios registros (nas coleções com dono). */
const SO_OS_SEUS: ReadonlySet<Perfil> = new Set<Perfil>(['solicitante', 'pede_almox']);

/** No almoxarifado, viveirista e coletor também só veem o que eles mesmos pediram. */
const soOsSeus = (col: Colecao, p: Perfil) => SO_OS_SEUS.has(p) || (ehColecaoAlmox(col.nome) && (p === 'viveirista' || p === 'coletor'));

function viaDono(col: Colecao, perfis: Set<Perfil>, permitidos: Perfil[]): boolean {
  for (const p of perfis) if (!soOsSeus(col, p) && permitidos.includes(p)) return false;
  return !!col.campoDono && [...perfis].some((p) => soOsSeus(col, p) && permitidos.includes(p));
}

/** Os perfis do almoxarifado só contam nas coleções do almoxarifado (e os outros, só fora dele). */
export const ehColecaoAlmox = (nome: string) => nome.startsWith('almox_');

const ehDono = (ctx: ContextoUsuario, col: Colecao, reg: Record<string, unknown>) => !!col.campoDono && reg[col.campoDono] === ctx.id;

function perfisDaColecao(ctx: ContextoUsuario, col: Colecao, reg: Record<string, unknown>): Set<Perfil> {
  const s = perfisPara(ctx, col.porViveiro ? reg.viveiro_id : undefined);
  if (!ehColecaoAlmox(col.nome)) {
    s.delete('almoxarife');
    s.delete('pede_almox');
  } else {
    // quem autoriza pedidos vê o almoxarifado inteiro, como o gestor (que nele só olha)
    if (ctx.almoxAutoriza) s.add('gestor');
  }
  return s;
}

export function podeLer(ctx: ContextoUsuario, col: Colecao, reg: Record<string, unknown>): boolean {
  // almoxarifado: o administrador vê tudo; cada pessoa sempre vê o que é dela
  if (ehColecaoAlmox(col.nome) && (ctx.gestorGeral || ehDono(ctx, col, reg))) return true;
  const perfis = perfisDaColecao(ctx, col, reg);
  if (col.leitura === 'todos') {
    // Solicitante só vê os registros dele nas coleções que têm dono.
    if (col.campoDono && perfis.size === 1 && perfis.has('solicitante')) return reg[col.campoDono] === ctx.id;
    if (col.porViveiro && !perfis.size) return false;
    // Conta ainda sem perfil (pedido de acesso pendente): só os próprios registros nas coleções com dono.
    if (col.campoDono && !perfis.size) return reg[col.campoDono] === ctx.id;
    return perfis.size > 0 || !col.porViveiro;
  }
  if (viaDono(col, perfis, col.leitura)) return reg[col.campoDono!] === ctx.id;
  for (const p of perfis) if (col.leitura.includes(p)) return true;
  return false;
}

export function podeEscrever(ctx: ContextoUsuario, col: Colecao, reg: Record<string, unknown>): boolean {
  if (ctx.gestorGeral) return true;
  // quem está com o bem avisa o problema, qualquer que seja o perfil
  if (col.nome === 'almox_ocorrencia' && ehDono(ctx, col, reg)) return true;
  const escrita = escritaEfetiva(col, ctx.permissoes);
  const perfis = perfisDaColecao(ctx, col, reg);
  if (viaDono(col, perfis, escrita)) return reg[col.campoDono!] === ctx.id;
  for (const p of perfis) if (escrita.includes(p)) return true;
  return false;
}

/** O usuário está escrevendo só como solicitante (então o registro tem de ser dele)? */
export function escreveComoSolicitante(ctx: ContextoUsuario, col: Colecao, reg: Record<string, unknown>): boolean {
  if (ctx.gestorGeral) return false;
  const perfis = perfisDaColecao(ctx, col, reg);
  return viaDono(col, perfis, escritaEfetiva(col, ctx.permissoes));
}
