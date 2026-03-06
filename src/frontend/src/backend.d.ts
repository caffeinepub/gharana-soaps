import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Product {
    name: string;
    description: string;
    category: Category;
    rating: bigint;
    priceINR: bigint;
}
export enum Category {
    herbal = "herbal",
    moisturizing = "moisturizing",
    luxury = "luxury"
}
export interface backendInterface {
    getAllProducts(): Promise<Array<Product>>;
    getBanner(): Promise<string>;
    getProductByName(name: string): Promise<Product>;
    init(): Promise<void>;
}
