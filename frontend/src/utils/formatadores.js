export const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const doisDigitos = (n) => String(n).padStart(2, '0');

export const formatarMoeda = (valor) =>
  `R$ ${(Number(valor) || 0).toFixed(2).replace('.', ',')}`;

export const adicionarDias = (data, dias) => {
  const copia = new Date(data.getTime());
  copia.setDate(copia.getDate() + dias);
  return copia;
};

// Chave AAAA-MM-DD usada para marcar os dias de presença.
export const chaveDia = (data) =>
  `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;

export const formatarHora = (timestamp) => {
  const d = new Date(timestamp);
  return `${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
};

export const formatarData = (timestamp) => {
  const d = new Date(timestamp);
  return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const formatarDataHora = (timestamp) =>
  `${formatarData(timestamp)} às ${formatarHora(timestamp)}`;

// Rótulo usado para agrupar notificações: Hoje, Ontem ou a data.
export const rotuloDia = (timestamp) => {
  const hoje = new Date();
  const chave = chaveDia(new Date(timestamp));

  if (chave === chaveDia(hoje)) return 'Hoje';
  if (chave === chaveDia(adicionarDias(hoje, -1))) return 'Ontem';
  return formatarData(timestamp);
};

export const tempoRelativo = (timestamp) => {
  const diff = Date.now() - timestamp;
  const minutos = Math.floor(diff / 60000);

  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;

  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;

  const dias = Math.floor(horas / 24);
  if (dias === 1) return 'ontem';
  if (dias < 7) return `há ${dias} dias`;

  return formatarData(timestamp);
};

// Mantém apenas dígitos e uma vírgula (campo de valor em reais).
export const limparValorDigitado = (texto) => {
  const apenas = String(texto).replace(/[^0-9,]/g, '');
  const partes = apenas.split(',');

  if (partes.length <= 1) return apenas;
  return `${partes[0]},${partes.slice(1).join('').slice(0, 2)}`;
};

export const converterValorDigitado = (texto) =>
  Number(String(texto).replace(',', '.'));
