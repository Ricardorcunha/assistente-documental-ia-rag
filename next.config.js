/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pacotes que devem rodar apenas no servidor (Node.js), não no edge runtime
  experimental: {
    serverComponentsExternalPackages: ['pdf-parse', 'mammoth'],
  },

  webpack: (config, { isServer }) => {
    if (isServer) {
      // pdf-parse tenta importar arquivos de teste que não existem em produção
      config.resolve.alias = {
        ...config.resolve.alias,
        // Ignorar o arquivo de teste problemático do pdf-parse
        'fs/promises': false,
      }
    }

    // Ignorar o módulo canvas (dependência opcional do pdf-parse que não é necessária)
    config.externals = [
      ...(config.externals || []),
      { canvas: 'canvas' },
    ]

    return config
  },
}

module.exports = nextConfig
