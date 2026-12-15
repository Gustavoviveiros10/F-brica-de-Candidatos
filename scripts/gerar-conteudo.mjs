// Converte content/sprite.svg em módulo TS (assim entra no bundle da Vercel).

const pares = [
  ["content/sprite.svg", "lib/content/sprite.ts", "SPRITE_SVG"],
];
for (const [origem, destino, nome] of pares) {
  const texto = readFileSync(origem, "utf8");
  writeFileSync(
    destino,
    `// Gerado a partir de ${origem} (protótipo). Edite o arquivo de origem e rode \`npm run conteudo\`.\nexport const ${nome} = ${JSON.stringify(texto)};\n`,
  );
  console.log(`${origem} → ${destino}`);
}
