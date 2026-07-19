# MCP Tools Map - devgame

## Frontend Development Tasks

### File Management
- **filesystem/read**: Read HTML/CSS/JS files
- **filesystem/write**: Update frontend code
- **filesystem/list**: Browse project structure

### Asset Management
- **s3/list_objects**: Browse video/image assets
- **s3/upload_object**: Upload new media files
- **s3/get_object**: Retrieve asset metadata

## Backend Integration Tasks

### Database Operations
- **postgres/query**: Query user data, game stats
- **postgres/execute**: Update user profiles, transactions

### Payment Processing
- **stripe/create_payment_intent**: Process premium purchases
- **stripe/list_products**: Manage game products
- **stripe/create_customer**: Handle user accounts

### Community Engagement
- **discord/send_message**: Send notifications to channels
- **discord/create_channel**: Setup community spaces

### Research & Content
- **web-search/search**: Research gaming trends, competitors
- **web-search/answer**: Get technical implementation details

## Project Workflows

1. **Frontend Updates**: filesystem → s3 (assets)
2. **User Registration**: stripe → postgres → discord
3. **Content Management**: web-search → filesystem → s3
4. **Analytics**: postgres → web-search (market research)

## Environment Variables Needed
- `STRIPE_API_KEY`: Payment processing
- `DISCORD_BOT_TOKEN`: Community notifications
- `AWS_ACCESS_KEY_ID`: S3/R2 storage
- `AWS_SECRET_ACCESS_KEY`: S3/R2 storage
- `DATABASE_URL`: PostgreSQL connection

## Security Notes
- Payment data handled via Stripe MCP (PCI compliant)
- Database credentials isolated in MCP config
- Asset storage uses signed URLs via S3 MCP