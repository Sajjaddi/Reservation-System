import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        access_token: string;
        user: {
            id: number;
            username: string;
            phone_number: string;
        };
    }>;
    login(dto: LoginDto): Promise<{
        access_token: string;
        user: {
            id: number;
            username: string;
            phone_number: string;
        };
    }>;
    getProfile(req: {
        user: {
            sub: number;
        };
    }): Promise<import("../users/entities/user.entity.js").UserEntity>;
}
