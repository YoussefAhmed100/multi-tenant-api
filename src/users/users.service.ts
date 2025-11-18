import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async createUser(createUserDto: CreateUserDto,tenantId:string): Promise<User> {
    const { email,password } = createUserDto;

    const existingUser = await this.userModel.findOne({ email, tenantId });
    if (existingUser) {
      throw new ConflictException('User already exists in this tenant');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const createdUser = new this.userModel({ ...createUserDto, password: hashedPassword , tenantId });
    return createdUser.save();
  }

  async findAll(tenantId: string): Promise<User[]> {
    return this.userModel.find({ tenantId }).exec();
  }

  async findOne(id: string, tenantId: string): Promise<User> {
    const user = await this.userModel.findOne({ _id: id, tenantId }).exec();
    if (!user) throw new NotFoundException(`User with ID ${id} not found in this tenant`);
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto, tenantId: string): Promise<User> {
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    const updatedUser = await this.userModel.findOneAndUpdate(
      { _id: id, tenantId },
      updateUserDto,
      { new: true },
    ).exec();

    if (!updatedUser) throw new NotFoundException(`User with ID ${id} not found in this tenant`);

    return updatedUser;
  }

  async remove(id: string, tenantId: string): Promise<void> {
    const result = await this.userModel.findOneAndDelete({ _id: id, tenantId }).exec();
    if (!result) throw new NotFoundException(`User with ID ${id} not found in this tenant`);
  }

  async findByEmail(email: string, tenantId: string): Promise<User | null> {
    return this.userModel.findOne({ email, tenantId }).exec();
  }

  async validateUser(email: string, password: string, tenantId: string): Promise<User | null> {
    const user = await this.findByEmail(email, tenantId);
    if (!user) return null;

    const isPasswordMatching = await bcrypt.compare(password, user.password);
    if (isPasswordMatching) {
      return user;
    }
    return null;
  }

}
