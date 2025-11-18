import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(@InjectModel(Product.name) private productModel: Model<ProductDocument>) {}

  async create(createProductDto: CreateProductDto, tenantId: string): Promise<Product> {
    const createdProduct = new this.productModel({ ...createProductDto, tenantId });
    return createdProduct.save();
  }

  async findAll(tenantId: string): Promise<Product[]> {
    return this.productModel.find({ tenantId }).exec();
  }

  async findOne(id: string, tenantId: string): Promise<Product> {
    const product = await this.productModel.findOne({ _id: id, tenantId }).exec();
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto, tenantId: string): Promise<Product> {
    const product = await this.productModel.findOneAndUpdate(
      { _id: id, tenantId },
      updateProductDto,
      { new: true },
    );
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async remove(id: string, tenantId: string): Promise<void> {
    const result = await this.productModel.deleteOne({ _id: id, tenantId });
    if (result.deletedCount === 0) throw new NotFoundException('Product not found');
  }
}
