import { Deparments } from "src/deparments/entities/deparments.entity";

export class CreateSupplierDto {
    company_name:string;
    email:string;
    password:string;
    nit:string;
    address:string;
    phone:string;
    deparment:Deparments
    logo:string;
    company_description:string
}
