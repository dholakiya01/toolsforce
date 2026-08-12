import dynamic from 'next/dynamic';

// Maps tool.engineComponent (from the data files) -> the actual Client Component.
// Adding tool #4 later = one new line here + the component file itself.
export const toolRegistry = {

  // Image
  ImageToBase64Tool: dynamic(() => import('./image/image-to-base64/ImageToBase64Tool')),
  Base64ToImageTool: dynamic(() => import('./image/base64-to-image/Base64ToImageTool')),
  ImageConverterTool: dynamic(() => import('./image/image-converter/ImageConverterTool')),
  ImageBgRemoverTool: dynamic(() => import('./image/image-bg-remover/Imagebgremovertool')),
  PhotoEditorTool: dynamic(() => import('./image/photo-editor/Photoeditortool')),
  ImageWatermarkTool: dynamic(() => import('./image/image-watermark/Imagewatermarktool')),

  // Video
  VideoWatermarkTool: dynamic(() => import('./video/video-watermark/Videowatermarktool')),

  // HTML
  HtmlPreviewTool: dynamic(() => import('./html/html-preview/HtmlPreviewTool')),
  ResponsiveBreakpointPreviewTool: dynamic(() => import('./html/responsive-breakpoint-preview/ResponsiveBreakpointPreviewTool')),
  HtmlTextExtractorTool: dynamic(() => import('./html/html-text-extractor/HtmlTextExtractorTool')),
  ResponsivemockupgeneratorTool: dynamic(() => import('./html/responsive-mockup/ResponsivemockupgeneratorTool')),

  // Generator
  QrCodeGeneratorTool: dynamic(() => import('./generator/qr-code-generator/QrCodeGeneratorTool')),
  BarcodeGeneratorTool: dynamic(() => import('./generator/barcode-generator/BarcodeGeneratorTool')),
  PasswordGeneratorTool: dynamic(() => import('./generator/password-generator/PasswordGeneratorTool')),
  EsignatureGeneratorTool: dynamic(() => import('./generator/esignature-generator/EsignatureGeneratorTool')),
  ColorPaletteGeneratorTool: dynamic(() => import('./generator/color-palette-generator/ColorPaletteGeneratorTool')),
  QrCodeReaderTool: dynamic(() => import('./generator/qr-code-reader/QrCodeReaderTool')),
  BarcodeReaderTool: dynamic(() => import('./generator/barcode-reader/BarcodeReaderTool')),

  // Data
  DataVisualizationTool: dynamic(() => import('./data/data-visualization/DataVisualizationTool')),
  DiagramCreatorTool: dynamic(() => import('./data/diagram-creator/DiagramCreatorTool')),

  // Audio
  TextToSpeechTool: dynamic(() => import('./audio/text-to-speech/TextToSpeechTool')),
  SpeechToTextTool: dynamic(() => import('./audio/speech-to-text/SpeechToTextTool')),
  VideoToAudioConverterTool: dynamic(() => import('./audio/video-to-audio-converter/VideoToAudioConverterTool')),

  // Code
  JsonFormatterTool: dynamic(() => import('./code/json-formatter/JsonFormatterTool')),
  JsonToTypescriptTool: dynamic(() => import('./code/json-to-typescript/JsonToTypescriptTool.jsx')),
  JsonToMongodbSchemaTool: dynamic(() => import('./code/json-to-mongodb-schema/JsonToMongodbSchemaTool')),
  JsonToSqlTableTool: dynamic(() => import('./code/json-to-sql-table/JsonToSqlTableTool')),
  JsonToExcelTool: dynamic(() => import('./code/json-to-excel/JsonToExcel')),
  ConsoleColorGeneratorTool: dynamic(() => import('./code/console-color-generator/ConsoleColorGeneratorTool')),
  JsonTreeVisualizerTool: dynamic(() => import('./code/json-tree-visualizer/JsonTreeVisualizerTool')),
  TextToJsonConverterTool: dynamic(() => import('./code/text-to-json-converter/Texttojsonconvertertool')),
  SqlVisualizerTool: dynamic(() => import('./code/sql-visualizer/SqlVisualizerTool')),
  CodeScreenshotBeautifierTool: dynamic(() => import('./code-screenshot-beautifier/CodeScreenshotBeautifierTool')),
  ConsoleLogCleanerTool: dynamic(() => import('./code/console-log-cleaner/ConsoleLogCleanerTool')),
  ApiMockGeneratorTool: dynamic(() => import('./code/api-mock-generator/ApiMockGeneratorTool')),
  CronSchedulerTool: dynamic(() => import('./code/cron-scheduler/CronSchedulerTool')),

  // Bussiness Tools
  InvoiceGeneratorTool: dynamic(() => import('./bussiness/invoice-generator/InvoiceGeneratorTool')),
  SalaryCalculatorTool: dynamic(() => import('./bussiness/salary-calculator/SalaryCalculatorTool')),
  ProfitMarginCalculatorTool: dynamic(() => import('./bussiness/profit-margin-calculator/ProfitMarginCalculatorTool')),
  GstCalculatorTool: dynamic(() => import('./bussiness/gst-calculator/GstCalculatorTool')),
  EmiCalculatorTool: dynamic(() => import('./bussiness/emi-calculator/EmiCalculatorTool')),
  LoanCalculatorTool: dynamic(() => import('./bussiness/loan-calculator/LoanCalculatorTool')),
  PercentageCalculatorTool: dynamic(() => import('./bussiness/percentage-calculator/PercentageCalculatorTool')),
  AgeCalculatorTool: dynamic(() => import('./bussiness/age-calculator/AgeCalculatorTool')),
  WorkingDaysCalculatorTool: dynamic(() => import('./bussiness/working-days-calculator/WorkingDaysCalculatorTool')),
  TimeDifferenceCalculatorTool: dynamic(() => import('./bussiness/time-difference-calculator/TimeDifferenceCalculatorTool')),
  FloorPlanEditorTool: dynamic(() => import('./bussiness/floor-plan-editor/Floorplaneditortool')),

  // PDF
  PdfToWordTool: dynamic(() => import('./pdf/pdf-to-word/PdfToWordTool')),

  // Text
  WordCounterTool: dynamic(() => import('./text/word-counter/WordCounterTool')),
  CaseConverterTool: dynamic(() => import('./text/case-converter/CaseConverterTool')),
  LoremIpsumGeneratorTool: dynamic(() => import('./text/lorem-ipsum-generator/LoremIpsumGeneratorTool')),
  TextReverserTool: dynamic(() => import('./text/text-reverser/TextReverserTool')),
  DuplicateLineRemoverTool: dynamic(() => import('./text/duplicate-line-remover/DuplicateLineRemoverTool')),
  FindReplaceTextTool: dynamic(() => import('./text/find-replace-text/FindReplaceTextTool')),

  // Education
  DsaVisualizerTool: dynamic(() => import('./education/dsa-visualizer/DsaVisualizerTool')),
  // Re: dynamic(() => import('./education/dsa-visualizer')),
  Recursionvisualizertool: dynamic(() => import('./education/aa/Recursionvisualizertool')),
  LinkedListVisualizerTool: dynamic(() => import('./education/linked-list-visualizer/LinkedListVisualizerTool')),
  TreeVisualizerTool: dynamic(() => import('./education/tree-visualizer/TreeVisualizerTool')),
  Eventloopvisualizerengine: dynamic(() => import('./education/event-loop-visualizer/Eventloopvisualizerengine')),

  // SEO 
  MetaTagsExtractorEngine: dynamic(() => import('./seo/meta-tags-extractor/MetaTagsExtractorEngine')),
};
