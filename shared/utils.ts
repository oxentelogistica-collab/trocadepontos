// Utility functions shared between frontend and backend

export function formatCpf(cpf: string): string {
  // Remove all non-numeric characters
  const cleaned = cpf.replace(/\D/g, "");
  
  // Ensure it has 11 digits
  if (cleaned.length !== 11) {
    return cpf; // Return original if invalid
  }
  
  // Format to XXX.XXX.XXX-XX
  return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6, 9)}-${cleaned.slice(9, 11)}`;
}

export function cleanCpf(cpf: string): string {
  // Remove all non-numeric characters, return only digits
  return cpf.replace(/\D/g, "");
}

export function isValidCpf(cpf: string): boolean {
  const cleaned = cleanCpf(cpf);
  return cleaned.length === 11;
}