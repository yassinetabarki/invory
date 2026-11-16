<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * INV-17-a (ADR-0031): unit codes in the database. Nothing writes any of it before INV-17-b.
 *
 * - `production_units`: one unit of a start with its own code, made only when asked. `number` is unique in the start (from
 *   `production_batches.last_unit_number` on the start's first batch, never reused); `production_batch_id` is the batch holding it now;
 *   `code` is the 24 random letters and digits in its label's QR link. Units are never deleted.
 * - `production_batch_moves.production_unit_id`: the unit a scan moved.
 * - `workshop_label_settings.unit_label_size`: `a4_24` (the default) or `label_50x30`.
 *
 * PostgreSQL only: `unique(workshop_id, id)`, composite keys so no column points at another workshop's row, and CHECKs.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('production_units', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('workshop_id')->constrained('workshops')->restrictOnDelete();
            $table->foreignId('start_id')->constrained('production_batches')->restrictOnDelete();
            $table->unsignedInteger('number');
            $table->foreignId('production_batch_id')->constrained('production_batches')->restrictOnDelete();
            $table->string('code', 24)->unique();
            $table->string('status', 16);
            $table->foreignId('product_restock_id')->nullable()->constrained('product_restocks')->restrictOnDelete();
            $table->timestamp('finished_at')->nullable();
            $table->timestamps();

            $table->unique(['start_id', 'number']);
            $table->index(['production_batch_id', 'number']);
            $table->index(['workshop_id', 'start_id']);
        });

        Schema::table('production_batches', function (Blueprint $table): void {
            $table->unsignedInteger('last_unit_number')->default(0)->after('joined_into_id');
        });

        Schema::table('production_batch_moves', function (Blueprint $table): void {
            $table->foreignId('production_unit_id')->nullable()->after('production_batch_id')->constrained('production_units')->restrictOnDelete();
        });

        Schema::table('workshop_label_settings', function (Blueprint $table): void {
            $table->string('unit_label_size', 16)->default('a4_24')->after('ticket_size');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE production_units ADD CONSTRAINT production_units_workshop_id_id_unique UNIQUE (workshop_id, id)');
            DB::statement('ALTER TABLE production_units ADD CONSTRAINT production_units_workshop_start_foreign FOREIGN KEY (workshop_id, start_id) REFERENCES production_batches (workshop_id, id)');
            DB::statement('ALTER TABLE production_units ADD CONSTRAINT production_units_workshop_batch_foreign FOREIGN KEY (workshop_id, production_batch_id) REFERENCES production_batches (workshop_id, id)');
            DB::statement('ALTER TABLE production_units ADD CONSTRAINT production_units_number_check CHECK (number >= 1)');
            DB::statement("ALTER TABLE production_units ADD CONSTRAINT production_units_status_check CHECK (status IN ('in_production', 'in_stock'))");
            DB::statement('ALTER TABLE production_batch_moves ADD CONSTRAINT production_batch_moves_workshop_unit_foreign FOREIGN KEY (workshop_id, production_unit_id) REFERENCES production_units (workshop_id, id)');
            DB::statement("ALTER TABLE workshop_label_settings ADD CONSTRAINT workshop_label_settings_unit_label_size_check CHECK (unit_label_size IN ('a4_24', 'label_50x30'))");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE workshop_label_settings DROP CONSTRAINT workshop_label_settings_unit_label_size_check');
            DB::statement('ALTER TABLE production_batch_moves DROP CONSTRAINT production_batch_moves_workshop_unit_foreign');
        }

        Schema::table('workshop_label_settings', function (Blueprint $table): void {
            $table->dropColumn('unit_label_size');
        });

        Schema::table('production_batch_moves', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('production_unit_id');
        });

        Schema::table('production_batches', function (Blueprint $table): void {
            $table->dropColumn('last_unit_number');
        });

        Schema::dropIfExists('production_units');
    }
};
