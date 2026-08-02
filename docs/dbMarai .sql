CREATE SCHEMA "security";

CREATE SCHEMA "security.users";

CREATE SCHEMA "master_data";

CREATE SCHEMA "health";

CREATE SCHEMA "ai";

CREATE SCHEMA "recommendations";

CREATE SCHEMA "rewards";

CREATE SCHEMA "partners";

CREATE SCHEMA "b2b";

CREATE SCHEMA "billing";

CREATE TABLE "security"."roles" (
  "id" serial PRIMARY KEY,
  "name" varchar(50) UNIQUE NOT NULL,
  "description" text,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "security"."users" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "role_id" int NOT NULL,
  "email" varchar(255) UNIQUE NOT NULL,
  "password_hash" varchar(255),
  "oauth_provider" varchar(50),
  "oauth_id" varchar(255),
  "plan_type" varchar(30) NOT NULL DEFAULT 'regular',
  "is_active" boolean DEFAULT true,
  "terms_accepted_at" timestamp NOT NULL,
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now()),
  "deleted_at" timestamp
);

CREATE TABLE "security"."super_admin_audit_logs" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "admin_id" uuid NOT NULL,
  "target_table" varchar(100) NOT NULL,
  "target_record_id" varchar(255) NOT NULL,
  "action_type" varchar(50) NOT NULL,
  "previous_state" jsonb,
  "new_state" jsonb,
  "executed_at" timestamp DEFAULT (now())
);

CREATE TABLE "security.users"."user_profiles" (
  "user_id" uuid PRIMARY KEY,
  "first_name" varchar(100) NOT NULL,
  "last_name" varchar(100) NOT NULL,
  "date_of_birth" date NOT NULL,
  "gender" varchar(50) NOT NULL,
  "region" varchar(150),
  "base_sensitivity_score" decimal(5,2) NOT NULL DEFAULT 0,
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "security.users"."user_habits_surveys" (
  "user_id" uuid PRIMARY KEY,
  "nutrition_score" int NOT NULL,
  "exercise_score" int NOT NULL,
  "work_environment_score" int NOT NULL,
  "academic_environment_score" int,
  "primary_stressor" varchar(100) NOT NULL,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "security.users"."user_diseases" (
  "user_id" uuid,
  "disease_id" int,
  "diagnosed_at" date,
  PRIMARY KEY ("user_id", "disease_id")
);

CREATE TABLE "security.users"."user_disabilities" (
  "user_id" uuid,
  "disability_id" int,
  PRIMARY KEY ("user_id", "disability_id")
);

CREATE TABLE "security.users"."user_medications" (
  "user_id" uuid,
  "medication_id" int,
  "medication_variety" varchar(150),
  PRIMARY KEY ("user_id", "medication_id")
);

CREATE TABLE "security.users"."user_cosmetics_inventory" (
  "user_id" uuid,
  "cosmetic_id" int,
  "is_equipped" boolean DEFAULT false,
  "unlocked_at" timestamp DEFAULT (now()),
  PRIMARY KEY ("user_id", "cosmetic_id")
);

CREATE TABLE "master_data"."master_diseases" (
  "id" serial PRIMARY KEY,
  "name" varchar(150) UNIQUE NOT NULL,
  "severity_weight" decimal(5,2) NOT NULL,
  "description" text,
  "created_at" timestamp DEFAULT (now()),
  "deleted_at" timestamp
);

CREATE TABLE "master_data"."master_disabilities" (
  "id" serial PRIMARY KEY,
  "name" varchar(150) UNIQUE NOT NULL,
  "severity_weight" decimal(5,2) NOT NULL,
  "description" text,
  "created_at" timestamp DEFAULT (now()),
  "deleted_at" timestamp
);

CREATE TABLE "master_data"."master_medications" (
  "id" serial PRIMARY KEY,
  "name" varchar(150) UNIQUE NOT NULL,
  "medication_type" varchar(100),
  "impact_weight" decimal(5,2) NOT NULL,
  "created_at" timestamp DEFAULT (now()),
  "deleted_at" timestamp
);

CREATE TABLE "master_data"."master_wellness_contents" (
  "id" serial PRIMARY KEY,
  "title" varchar(255) NOT NULL,
  "content_type" varchar(50) NOT NULL,
  "media_url" text NOT NULL,
  "duration_minutes" int,
  "is_premium" boolean DEFAULT true,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "master_data"."master_cosmetics" (
  "id" serial PRIMARY KEY,
  "name" varchar(100) NOT NULL,
  "cosmetic_type" varchar(50) NOT NULL,
  "asset_url" text NOT NULL,
  "is_premium" boolean DEFAULT true
);

CREATE TABLE "health"."health_metrics_logs" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid NOT NULL,
  "source_device" varchar(50),
  "metric_type" varchar(50) NOT NULL,
  "metric_value" decimal(10,2) NOT NULL,
  "is_processed_by_ai" boolean DEFAULT false,
  "recorded_at" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "health"."calendar_events_logs" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid NOT NULL,
  "event_title" varchar(255) NOT NULL,
  "event_description" text,
  "start_time" timestamp NOT NULL,
  "end_time" timestamp NOT NULL,
  "duration_minutes" int NOT NULL,
  "is_processed_by_ai" boolean DEFAULT false,
  "synced_at" timestamp DEFAULT (now())
);

CREATE TABLE "health"."mobility_routes_logs" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid NOT NULL,
  "origin_name" varchar(255),
  "destination_name" varchar(255),
  "route_zones" text,
  "travel_time_minutes" int NOT NULL,
  "traffic_level" varchar(50) NOT NULL,
  "is_processed_by_ai" boolean DEFAULT false,
  "recorded_at" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "health"."mood_tracking_logs" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid NOT NULL,
  "mood_score" int NOT NULL,
  "is_processed_by_ai" boolean DEFAULT false,
  "recorded_at" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "ai"."ai_vibrancy_logs" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid NOT NULL,
  "vibrancy_score" decimal(5,2) NOT NULL,
  "ai_model_version" varchar(50) NOT NULL DEFAULT 'v1.0-analytical',
  "context_factors" jsonb,
  "calculated_at" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "ai"."ai_predictive_insights" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid NOT NULL,
  "insight_type" varchar(50) NOT NULL,
  "probability" decimal(5,2) NOT NULL,
  "target_date" date NOT NULL,
  "is_mitigated" boolean DEFAULT false,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "ai"."ai_user_preferences_model" (
  "user_id" uuid PRIMARY KEY,
  "affinity_active_rest" decimal(5,2) DEFAULT 1,
  "affinity_social_events" decimal(5,2) DEFAULT 1,
  "affinity_nutrition" decimal(5,2) DEFAULT 1,
  "affinity_clinical" decimal(5,2) DEFAULT 1,
  "last_trained_at" timestamp DEFAULT (now())
);

CREATE TABLE "recommendations"."user_content_consumptions" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid,
  "content_id" int,
  "consumed_at" timestamp DEFAULT (now())
);

CREATE TABLE "recommendations"."recommendation_interactions" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid,
  "partner_service_id" int,
  "interaction_type" varchar(20) NOT NULL,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "rewards"."qr_claims" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid,
  "partner_service_id" int,
  "qr_token" varchar(255) UNIQUE NOT NULL,
  "short_code" text UNIQUE,
  "status" varchar(30) NOT NULL DEFAULT 'generated',
  "commission_rate" decimal(5,2) NOT NULL,
  "generated_at" timestamp DEFAULT (now()),
  "scanned_at" timestamp,
  "expires_at" timestamp NOT NULL
);

CREATE TABLE "partners"."partner_profiles" (
  "user_id" uuid PRIMARY KEY,
  "commercial_name" varchar(255) NOT NULL,
  "business_category" varchar(100) NOT NULL,
  "logo_url" text,
  "partner_tier" varchar(50) NOT NULL DEFAULT 'freemium',
  "approval_status" varchar(50) NOT NULL DEFAULT 'pending',
  "created_at" timestamp DEFAULT (now()),
  "updated_at" timestamp DEFAULT (now())
);

CREATE TABLE "partners"."partner_services" (
  "id" serial PRIMARY KEY,
  "partner_id" uuid NOT NULL,
  "name" varchar(255) NOT NULL,
  "description" text,
  "target_audience" varchar(20) NOT NULL DEFAULT 'BOTH',
  "base_price" decimal(10,2) NOT NULL,
  "discount_description" varchar(255),
  "specific_attributes" jsonb,
  "is_active" boolean DEFAULT true,
  "created_at" timestamp DEFAULT (now()),
  "deleted_at" timestamp
);

CREATE TABLE "b2b"."b2b_companies" (
  "user_id" uuid PRIMARY KEY,
  "company_name" varchar(255) NOT NULL,
  "industry" varchar(100),
  "logo_url" text,
  "max_licenses" int NOT NULL,
  "approval_status" varchar(50) NOT NULL DEFAULT 'pending',
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "b2b"."b2b_departments" (
  "id" serial PRIMARY KEY,
  "company_id" uuid NOT NULL,
  "name" varchar(100) NOT NULL,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "b2b"."b2b_invitations" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "company_id" uuid NOT NULL,
  "department_id" int NOT NULL,
  "email" varchar(255) NOT NULL,
  "invitation_token" varchar(255) UNIQUE NOT NULL,
  "status" varchar(50) NOT NULL DEFAULT 'pending',
  "expires_at" timestamp NOT NULL,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "b2b"."b2b_collaborators" (
  "user_id" uuid PRIMARY KEY,
  "department_id" int NOT NULL,
  "joined_at" timestamp DEFAULT (now())
);

CREATE TABLE "billing"."b2c_subscription_billing" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "user_id" uuid NOT NULL,
  "amount_paid" decimal(10,2) NOT NULL DEFAULT 4.99,
  "currency" varchar(10) DEFAULT 'USD',
  "payment_status" varchar(50) NOT NULL,
  "billing_period_start" timestamp NOT NULL,
  "billing_period_end" timestamp NOT NULL,
  "transaction_reference" varchar(255),
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "billing"."b2b_contracts_billing" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "company_id" uuid NOT NULL,
  "contract_amount" decimal(12,2) NOT NULL,
  "currency" varchar(10) DEFAULT 'USD',
  "payment_status" varchar(50) NOT NULL,
  "contract_start_date" date NOT NULL,
  "contract_end_date" date NOT NULL,
  "licenses_purchased" int NOT NULL,
  "created_at" timestamp DEFAULT (now())
);

CREATE TABLE "billing"."partner_commission_invoices" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "partner_id" uuid NOT NULL,
  "invoice_period_month" date NOT NULL,
  "total_qrs_scanned" int NOT NULL,
  "total_commission_owed" decimal(10,2) NOT NULL,
  "status" varchar(50) NOT NULL DEFAULT 'pending_payment',
  "generated_at" timestamp DEFAULT (now())
);

CREATE INDEX ON "security"."users" ("email");

CREATE INDEX ON "security"."users" ("plan_type");

CREATE INDEX ON "security"."super_admin_audit_logs" ("admin_id");

CREATE INDEX ON "security"."super_admin_audit_logs" ("target_table", "action_type");

CREATE INDEX ON "health"."health_metrics_logs" ("user_id", "recorded_at");

CREATE INDEX ON "health"."health_metrics_logs" ("user_id", "metric_type", "recorded_at");

CREATE INDEX ON "health"."calendar_events_logs" ("user_id", "start_time");

CREATE INDEX ON "health"."mobility_routes_logs" ("user_id", "recorded_at");

CREATE INDEX ON "health"."mood_tracking_logs" ("user_id", "recorded_at");

CREATE INDEX ON "ai"."ai_vibrancy_logs" ("user_id", "calculated_at");

CREATE INDEX ON "ai"."ai_predictive_insights" ("user_id", "target_date");

CREATE INDEX ON "recommendations"."recommendation_interactions" ("user_id", "partner_service_id", "interaction_type");

CREATE INDEX ON "rewards"."qr_claims" ("qr_token");

CREATE INDEX ON "rewards"."qr_claims" ("user_id", "status");

CREATE INDEX ON "partners"."partner_services" ("partner_id", "is_active");

CREATE INDEX ON "b2b"."b2b_invitations" ("invitation_token");

CREATE INDEX ON "b2b"."b2b_invitations" ("company_id", "status");

CREATE INDEX ON "b2b"."b2b_collaborators" ("department_id");

CREATE INDEX ON "billing"."b2c_subscription_billing" ("user_id", "payment_status");

CREATE INDEX ON "billing"."partner_commission_invoices" ("partner_id", "status");

COMMENT ON COLUMN "security"."roles"."name" IS '''Usuario Final'', ''Partner'', ''B2B Admin'', ''Super Admin''';

COMMENT ON COLUMN "security"."users"."id" IS 'UUID obligatorio por seguridad y privacidad de datos de salud';

COMMENT ON COLUMN "security"."users"."password_hash" IS 'Nullable si el registro es puramente por OAuth';

COMMENT ON COLUMN "security"."users"."oauth_provider" IS '''google'', ''apple'', ''microsoft'', o null';

COMMENT ON COLUMN "security"."users"."oauth_id" IS 'ID único provisto por el proveedor OAuth';

COMMENT ON COLUMN "security"."users"."plan_type" IS '''regular'', ''premium'', ''b2b_premium''';

COMMENT ON COLUMN "security"."users"."terms_accepted_at" IS 'Timestamp obligatorio para auditoría de aceptación de TyC';

COMMENT ON COLUMN "security"."users"."created_at" IS 'Fecha de ingreso a la app';

COMMENT ON COLUMN "security"."users"."deleted_at" IS 'Soft Delete: Crucial para no romper el historial analítico de la IA si una cuenta se da de baja';

COMMENT ON COLUMN "security"."super_admin_audit_logs"."admin_id" IS 'El Super Admin que ejecutó la acción (role_id = 4)';

COMMENT ON COLUMN "security"."super_admin_audit_logs"."target_table" IS 'Ej: ''partner_profiles'', ''master_diseases''';

COMMENT ON COLUMN "security"."super_admin_audit_logs"."target_record_id" IS 'El ID del registro modificado';

COMMENT ON COLUMN "security"."super_admin_audit_logs"."action_type" IS 'Ej: ''APPROVE_PARTNER'', ''UPDATE_DISEASE_WEIGHT'', ''SUSPEND_B2B''';

COMMENT ON COLUMN "security"."super_admin_audit_logs"."previous_state" IS 'El estado de los datos ANTES del cambio';

COMMENT ON COLUMN "security"."super_admin_audit_logs"."new_state" IS 'El estado de los datos DESPUÉS del cambio';

COMMENT ON COLUMN "security.users"."user_profiles"."gender" IS 'Sexo/Genero orientado a variables clinicas de salud';

COMMENT ON COLUMN "security.users"."user_profiles"."region" IS 'Opcional: Ubicacion geografica base para analisis regional futuro';

COMMENT ON COLUMN "security.users"."user_profiles"."base_sensitivity_score" IS 'Coeficiente ''S'' calculado dinamicamente al finalizar el Onboarding';

COMMENT ON COLUMN "security.users"."user_habits_surveys"."nutrition_score" IS 'Escala 1 al 3';

COMMENT ON COLUMN "security.users"."user_habits_surveys"."exercise_score" IS 'Escala 1 al 3';

COMMENT ON COLUMN "security.users"."user_habits_surveys"."work_environment_score" IS 'Escala 1 al 3';

COMMENT ON COLUMN "security.users"."user_habits_surveys"."academic_environment_score" IS 'Escala 1 al 3 (Nullable si no estudia)';

COMMENT ON COLUMN "security.users"."user_habits_surveys"."primary_stressor" IS 'Factor de estres principal autoidentificado';

COMMENT ON COLUMN "security.users"."user_diseases"."diagnosed_at" IS 'Opcional: Cuando se diagnostico';

COMMENT ON COLUMN "security.users"."user_medications"."medication_variety" IS 'Especificacion de variedad del medicamento segun el Onboarding';

COMMENT ON COLUMN "security.users"."user_cosmetics_inventory"."is_equipped" IS 'Solo puede haber 1 equipado por ''cosmetic_type''';

COMMENT ON COLUMN "master_data"."master_diseases"."severity_weight" IS 'Peso numerico que impactara al coeficiente S';

COMMENT ON COLUMN "master_data"."master_diseases"."deleted_at" IS 'Soft Delete para mantener integridad historica';

COMMENT ON COLUMN "master_data"."master_disabilities"."severity_weight" IS 'Aislado de enfermedades por requerimiento clinico';

COMMENT ON COLUMN "master_data"."master_disabilities"."deleted_at" IS 'Soft Delete';

COMMENT ON COLUMN "master_data"."master_medications"."medication_type" IS 'Categoria o familia del farmaco';

COMMENT ON COLUMN "master_data"."master_medications"."impact_weight" IS 'Ponderacion en el algoritmo predictivo';

COMMENT ON COLUMN "master_data"."master_medications"."deleted_at" IS 'Soft Delete';

COMMENT ON COLUMN "master_data"."master_wellness_contents"."content_type" IS '''yoga'', ''meditation'', ''recipe'', ''breathing_guide''';

COMMENT ON COLUMN "master_data"."master_wellness_contents"."media_url" IS 'URL del video/audio alojado en AWS S3 o similar';

COMMENT ON COLUMN "master_data"."master_wellness_contents"."duration_minutes" IS 'Duración de la sesión para mostrar en la UI';

COMMENT ON COLUMN "master_data"."master_wellness_contents"."is_premium" IS 'Permite liberar contenido gratuito (freemium) a futuro';

COMMENT ON COLUMN "master_data"."master_cosmetics"."cosmetic_type" IS '''hat'', ''skin'', ''accessory'', ''background''';

COMMENT ON COLUMN "master_data"."master_cosmetics"."asset_url" IS 'Ruta del recurso gráfico para renderizar en React Native';

COMMENT ON COLUMN "health"."health_metrics_logs"."source_device" IS '''apple_health'', ''samsung_health'', ''huawei_health'', ''manual''';

COMMENT ON COLUMN "health"."health_metrics_logs"."metric_type" IS '''steps'', ''sleep_minutes'', ''heart_rate_bpm''';

COMMENT ON COLUMN "health"."health_metrics_logs"."is_processed_by_ai" IS 'Bandera para Celery/FastAPI. Indica si la IA ya leyo este dato';

COMMENT ON COLUMN "health"."calendar_events_logs"."event_title" IS 'Input semantico para determinar si es un estresor o boost';

COMMENT ON COLUMN "health"."calendar_events_logs"."event_description" IS 'Contexto adicional para la IA (Opcional)';

COMMENT ON COLUMN "health"."calendar_events_logs"."duration_minutes" IS 'Guardado previamente calculado para ahorrar cómputo en la IA';

COMMENT ON COLUMN "health"."mobility_routes_logs"."origin_name" IS 'Ej: ''Casa'', ''UNAH''';

COMMENT ON COLUMN "health"."mobility_routes_logs"."route_zones" IS 'Zonas por las que pasa (ej: ''Boulevard Morazán'', ''Anillo Periférico'') para contexto de la IA';

COMMENT ON COLUMN "health"."mobility_routes_logs"."traffic_level" IS '''low'', ''medium'', ''high'', ''critical''';

COMMENT ON COLUMN "health"."mood_tracking_logs"."mood_score" IS 'Escala del 1 al 5. Es el valor ''E'' directo para la IA';

COMMENT ON COLUMN "ai"."ai_vibrancy_logs"."ai_model_version" IS 'Trazabilidad de qué versión del Modelo I hizo el cálculo';

COMMENT ON COLUMN "ai"."ai_vibrancy_logs"."context_factors" IS 'JSONB con los pesos de los detonantes (ej. {''sleep_penalty'': -10, ''traffic_penalty'': -5}). Útil para auditoría';

COMMENT ON COLUMN "ai"."ai_predictive_insights"."insight_type" IS '''fatigue_peak_expected'', ''burnout_risk'', ''recovery_boost''';

COMMENT ON COLUMN "ai"."ai_predictive_insights"."probability" IS 'Nivel de confianza de la IA (0.00 a 1.00)';

COMMENT ON COLUMN "ai"."ai_predictive_insights"."target_date" IS 'Día en el que se predice que ocurrirá el pico';

COMMENT ON COLUMN "ai"."ai_predictive_insights"."is_mitigated" IS 'True si el usuario tomó acciones y la IA detecta que evitó el pico';

COMMENT ON COLUMN "ai"."ai_user_preferences_model"."user_id" IS 'Relación 1 a 1. El estado actual de los gustos del usuario';

COMMENT ON COLUMN "ai"."ai_user_preferences_model"."affinity_active_rest" IS 'Afinidad a yoga, estiramientos, etc.';

COMMENT ON COLUMN "ai"."ai_user_preferences_model"."affinity_social_events" IS 'Afinidad a parques, convivios';

COMMENT ON COLUMN "ai"."ai_user_preferences_model"."affinity_nutrition" IS 'Afinidad a comida saludable';

COMMENT ON COLUMN "ai"."ai_user_preferences_model"."affinity_clinical" IS 'Afinidad a terapeutas y psicólogos';

COMMENT ON COLUMN "ai"."ai_user_preferences_model"."last_trained_at" IS 'Última vez que el Modelo II actualizó estos pesos';

COMMENT ON COLUMN "recommendations"."recommendation_interactions"."partner_service_id" IS 'PREPARACION PARA EPICA V: ID del producto del Partner';

COMMENT ON COLUMN "recommendations"."recommendation_interactions"."interaction_type" IS '''thumbs_up'', ''thumbs_down'', ''viewed''';

COMMENT ON COLUMN "rewards"."qr_claims"."partner_service_id" IS 'PREPARACION PARA EPICA V: Producto/Servicio reclamado';

COMMENT ON COLUMN "rewards"."qr_claims"."qr_token" IS 'Hash seguro generado por el backend';

COMMENT ON COLUMN "rewards"."qr_claims"."status" IS '''generated'', ''scanned'', ''expired'', ''cancelled''';

COMMENT ON COLUMN "rewards"."qr_claims"."commission_rate" IS '2.00 (Premium) o 5.00 (Regular). Se congela al momento de generar el QR';

COMMENT ON COLUMN "rewards"."qr_claims"."scanned_at" IS 'Se llena cuando el Partner escanea el código en su local';

COMMENT ON COLUMN "rewards"."qr_claims"."expires_at" IS 'Fecha límite para usar el QR';

COMMENT ON COLUMN "partners"."partner_profiles"."user_id" IS 'Relación 1 a 1 con la tabla users (role_id = 2)';

COMMENT ON COLUMN "partners"."partner_profiles"."business_category" IS '''gym'', ''restaurant'', ''therapist'', ''park''';

COMMENT ON COLUMN "partners"."partner_profiles"."partner_tier" IS '''freemium'' o ''premium''';

COMMENT ON COLUMN "partners"."partner_profiles"."approval_status" IS '''pending'', ''approved'', ''rejected''';

COMMENT ON COLUMN "partners"."partner_services"."target_audience" IS '''B2C'' (Usuario Final), ''B2B'' (Empresas), ''BOTH''';

COMMENT ON COLUMN "partners"."partner_services"."discount_description" IS 'Ej: ''20% off'', ''Sesión de prueba gratis''';

COMMENT ON COLUMN "partners"."partner_services"."specific_attributes" IS 'Ej: {''calories'': 300} para comida, {''duration_mins'': 60} para terapeutas';

COMMENT ON COLUMN "partners"."partner_services"."deleted_at" IS 'Soft delete imperativo para no corromper QRs históricos ya escaneados';

COMMENT ON COLUMN "b2b"."b2b_companies"."user_id" IS 'Relación 1 a 1 con users (role_id = 3)';

COMMENT ON COLUMN "b2b"."b2b_companies"."max_licenses" IS 'Limite de cupos premium pactados en la negociacion comercial';

COMMENT ON COLUMN "b2b"."b2b_companies"."approval_status" IS '''pending'', ''approved'', ''suspended''';

COMMENT ON COLUMN "b2b"."b2b_departments"."name" IS 'Ej: ''Ventas'', ''IT'', ''RRHH''';

COMMENT ON COLUMN "b2b"."b2b_invitations"."department_id" IS 'A que departamento se le asignara al aceptar';

COMMENT ON COLUMN "b2b"."b2b_invitations"."status" IS '''pending'', ''accepted'', ''revoked'', ''expired''';

COMMENT ON COLUMN "b2b"."b2b_collaborators"."user_id" IS 'El colaborador (Usuario Final con plan ''b2b_premium'')';

COMMENT ON COLUMN "billing"."b2c_subscription_billing"."payment_status" IS '''success'', ''failed'', ''refunded''';

COMMENT ON COLUMN "billing"."b2c_subscription_billing"."transaction_reference" IS 'ID de la pasarela de pago (Ej: Stripe o PayPal)';

COMMENT ON COLUMN "billing"."b2b_contracts_billing"."contract_amount" IS 'Monto total negociado por el agente B2B de Marai';

COMMENT ON COLUMN "billing"."b2b_contracts_billing"."payment_status" IS '''pending'', ''paid'', ''overdue''';

COMMENT ON COLUMN "billing"."b2b_contracts_billing"."licenses_purchased" IS 'Snapshot de cuántas licencias se cobraron';

COMMENT ON COLUMN "billing"."partner_commission_invoices"."invoice_period_month" IS 'Mes de facturacion (Ej: ''2026-06-01'')';

COMMENT ON COLUMN "billing"."partner_commission_invoices"."total_qrs_scanned" IS 'Cantidad total de QRs canjeados en ese mes';

COMMENT ON COLUMN "billing"."partner_commission_invoices"."total_commission_owed" IS 'Suma total de la comision generada (las del 2% y 5%)';

COMMENT ON COLUMN "billing"."partner_commission_invoices"."status" IS '''pending_payment'', ''paid_by_partner''';

ALTER TABLE "security"."users" ADD FOREIGN KEY ("role_id") REFERENCES "security"."roles" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_profiles" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_habits_surveys" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_diseases" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_diseases" ADD FOREIGN KEY ("disease_id") REFERENCES "master_data"."master_diseases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_disabilities" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_disabilities" ADD FOREIGN KEY ("disability_id") REFERENCES "master_data"."master_disabilities" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_medications" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_medications" ADD FOREIGN KEY ("medication_id") REFERENCES "master_data"."master_medications" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "health"."health_metrics_logs" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "health"."calendar_events_logs" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "health"."mobility_routes_logs" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "health"."mood_tracking_logs" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "ai"."ai_vibrancy_logs" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "ai"."ai_predictive_insights" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "ai"."ai_user_preferences_model" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "recommendations"."user_content_consumptions" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "recommendations"."user_content_consumptions" ADD FOREIGN KEY ("content_id") REFERENCES "master_data"."master_wellness_contents" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_cosmetics_inventory" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security.users"."user_cosmetics_inventory" ADD FOREIGN KEY ("cosmetic_id") REFERENCES "master_data"."master_cosmetics" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "recommendations"."recommendation_interactions" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "rewards"."qr_claims" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "partners"."partner_profiles" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "partners"."partner_services" ADD FOREIGN KEY ("partner_id") REFERENCES "partners"."partner_profiles" ("user_id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "b2b"."b2b_companies" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "b2b"."b2b_departments" ADD FOREIGN KEY ("company_id") REFERENCES "b2b"."b2b_companies" ("user_id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "b2b"."b2b_invitations" ADD FOREIGN KEY ("company_id") REFERENCES "b2b"."b2b_companies" ("user_id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "b2b"."b2b_invitations" ADD FOREIGN KEY ("department_id") REFERENCES "b2b"."b2b_departments" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "b2b"."b2b_collaborators" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "b2b"."b2b_collaborators" ADD FOREIGN KEY ("department_id") REFERENCES "b2b"."b2b_departments" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "security"."super_admin_audit_logs" ADD FOREIGN KEY ("admin_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "billing"."b2c_subscription_billing" ADD FOREIGN KEY ("user_id") REFERENCES "security"."users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "billing"."b2b_contracts_billing" ADD FOREIGN KEY ("company_id") REFERENCES "b2b"."b2b_companies" ("user_id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "billing"."partner_commission_invoices" ADD FOREIGN KEY ("partner_id") REFERENCES "partners"."partner_profiles" ("user_id") DEFERRABLE INITIALLY IMMEDIATE;
