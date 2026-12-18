import { getPool } from "../../shared/db/pool";
import { adminAccountStore } from "../../modules/identity/infrastructure/pg-admin-accounts";
import { adminShelterStore } from "../../modules/shelter/infrastructure/pg-admin-shelters";

export const accounts = () => adminAccountStore(getPool());
export const shelters = () => adminShelterStore(getPool());
