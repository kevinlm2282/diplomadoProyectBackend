import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginDto } from './dto/login.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UserService {

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ){}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Buscar usuario con sus relaciones
    const user = await this.userRepository.findOne({
      where: { email, password },
      relations: ['supplier', 'client'],
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (user.password !== password) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Verificar contraseña
    // const isPasswordValid = await bcrypt.compare(password, user.password);

    // if (!isPasswordValid) {
    //   throw new UnauthorizedException('Credenciales inválidas');
    // }

    // Preparar datos según el tipo de cuenta
    let accountData:any = null;
    if (user.typeAccount === 'SUPPLIER' && user.supplier) {
      accountData = {
        id: user.supplier.id,
        company_name: user.supplier.company_name,
        nit: user.supplier.nit,
        email: user.supplier.email,
        phone: user.supplier.phone,
        address: user.supplier.address,
        logo: user.supplier.logo,
        company_description: user.supplier.company_description,
      };
    } else if (user.typeAccount === 'CLIENT' && user.client) {
      accountData = {
        id: user.client.id,
        name: user.client.name,
        last_name_paternal: user.client.last_name_paternal,
        last_name_maternal: user.client.last_name_maternal,
        address: user.client.address,
        phone_number: user.client.phone_number
        // Agrega los campos del cliente que necesites
      };
    }
    console.log('la data de la cuenta es: ', accountData);
    // Retornar datos del usuario sin la contraseña
    return {
      // message: 'Login exitoso',
      user: {
        id: user.id,
        email: user.email,
        typeAccount: user.typeAccount,
        accountData,
      },
    };
  }
    
  create(createUserDto: CreateUserDto) {
    return 'This action adds a new user';
  }

  findAll() {
    return `This action returns all user`;
  }

  async findOne(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['supplier', 'client']
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    // Excluir password en la respuesta
    const { password, ...userWithoutPassword } = user;

    // Determinar el tipo de cuenta basado en las relaciones
    let accountType:any = null;
    let relatedData:any = null;

    if (user.supplier) {
      accountType = 'SUPPLIER';
      relatedData = user.supplier;
    } else if (user.client) {
      accountType = 'CLIENT';
      relatedData = user.client;
    }
    console.log('los datos:', relatedData);
    return {
      success: true,
      user: {
        ...userWithoutPassword,
        accountType,
      }
    };
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
