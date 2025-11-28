export interface Customer {
  customer_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  registration_date: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCustomerRequest {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

export interface UpdateCustomerRequest {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}
