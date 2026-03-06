export interface ValidationError {
  field: string;
  message: string;
}

export function validateProductForm(data: {
  name: string;
  description: string;
  price: string;
}): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.name.trim()) {
    errors.push({ field: "name", message: "Product name is required" });
  }

  if (!data.description.trim()) {
    errors.push({ field: "description", message: "Description is required" });
  }

  const price = parseFloat(data.price);
  if (isNaN(price) || price <= 0) {
    errors.push({ field: "price", message: "Price must be a positive number" });
  }

  return errors;
}

export function validateLoginForm(data: {
  email: string;
  password: string;
}): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.email.trim()) {
    errors.push({ field: "email", message: "Email is required" });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push({ field: "email", message: "Invalid email format" });
  }

  if (!data.password) {
    errors.push({ field: "password", message: "Password is required" });
  } else if (data.password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters",
    });
  }

  return errors;
}
