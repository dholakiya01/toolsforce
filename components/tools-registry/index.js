import dynamic from 'next/dynamic';

// Maps tool.engineComponent (from the data files) -> the actual Client Component.
// Adding tool #4 later = one new line here + the component file itself.
export const toolRegistry = {
  ImageToBase64Tool: dynamic(() => import('./image-to-base64/ImageToBase64Tool')),
  Base64ToImageTool: dynamic(() => import('./base64-to-image/Base64ToImageTool')),
  HtmlPreviewTool: dynamic(() => import('./html-preview/HtmlPreviewTool')),
  QrCodeGeneratorTool: dynamic(() => import('./qr-code-generator/QrCodeGeneratorTool')),
  BarcodeGeneratorTool: dynamic(() => import('./barcode-generator/BarcodeGeneratorTool')),
  PasswordGeneratorTool: dynamic(() => import('./password-generator/PasswordGeneratorTool')),
  EsignatureGeneratorTool: dynamic(() => import('./esignature-generator/EsignatureGeneratorTool')),
  ColorPaletteGeneratorTool: dynamic(() => import('./color-palette-generator/ColorPaletteGeneratorTool')),
  InvoiceGeneratorTool: dynamic(() => import('./invoice-generator/InvoiceGeneratorTool')),
  DataVisualizationTool: dynamic(() => import('./data-visualization/DataVisualizationTool')),
  TextToSpeechTool: dynamic(() => import('./text-to-speech/TextToSpeechTool')),
  SpeechToTextTool: dynamic(() => import('./speech-to-text/SpeechToTextTool')),
  JsonFormatterTool: dynamic(() => import('./json-formatter/JsonFormatterTool')),
  JsonToTypescriptTool: dynamic(() => import('./json-to-typescript/JsonToTypescriptTool.jsx')),
  JsonToMongodbSchemaTool: dynamic(() => import('./json-to-mongodb-schema/JsonToMongodbSchemaTool')),
  JsonToSqlTableTool: dynamic(() => import('./json-to-sql-table/JsonToSqlTableTool')),
  ImageConverterTool: dynamic(() => import('./image-converter/ImageConverterTool.jsx')),
  JsonToExcelTool: dynamic(() => import('./json-to-excel/JsonToExcel'))
};
