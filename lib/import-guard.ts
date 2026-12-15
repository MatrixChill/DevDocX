/** Local JSON imports are user files; cap them before reading into memory. */
export const MAX_IMPORT_BYTES = 512 * 1024;

export function importTooLarge(file: File): boolean {
  return file.size > MAX_IMPORT_BYTES;
}

export function importLimitMessage(locale: "pt" | "en"): string {
  return locale === "en"
    ? `The file is larger than ${MAX_IMPORT_BYTES / 1024} KB. Import a file exported by DevDocX.`
    : `O ficheiro excede ${MAX_IMPORT_BYTES / 1024} KB. Importa um ficheiro exportado pelo DevDocX.`;
}
