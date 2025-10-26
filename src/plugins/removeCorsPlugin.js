// 自定义插件：移除HTML中的crossorigin属性
export default function removeCorsPlugin() {
  return {
    name: 'remove-cors-attributes',
    // 在生成HTML后处理 - 只在生产构建时移除type="module"
    generateBundle(options, bundle) {
      // 遍历所有文件
      Object.keys(bundle).forEach(key => {
        const file = bundle[key];
        // 只处理HTML文件
        if (file.type === 'asset' && key.endsWith('.html')) {
          // 替换所有crossorigin属性
          file.source = file.source.toString().replace(/\s*crossorigin\s*=\s*["\'](?:anonymous|use-credentials)["\']/gi, '');
          // 也移除script标签中的type="module"
          file.source = file.source.toString().replace(/<script\s+type\s*=\s*["\']module["\']/gi, '<script');
          // 移除modulepreload相关代码
          file.source = file.source.toString().replace(/<link\s+rel\s*=\s*["\']modulepreload["\'].*?\/>/gi, '');
          // 移除modulepreload脚本
          file.source = file.source.toString().replace(/<script[^>]*>\s*\(function\(\)\{[^\}]*\}\)\(\);\s*<\/script>/i, '');
        }
      });
    },
    // 开发环境中只移除crossorigin属性，保留type="module"
    transformIndexHtml(html) {
      return html
        .replace(/\s*crossorigin\s*=\s*["\'](?:anonymous|use-credentials)["\']/gi, '');
    }
  };
}