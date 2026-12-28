import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'isStockValid', async: false })
export class IsStockValid implements ValidatorConstraintInterface {
  validate(stock: number, args: ValidationArguments): boolean {
    const category = args.object as { capacity: number };

    return stock <= category.capacity;
  }
  defaultMessage(): string {
    return 'Stock cannot exceed ticket capacity';
  }
}
