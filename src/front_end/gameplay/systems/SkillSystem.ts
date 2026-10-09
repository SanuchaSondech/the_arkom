import Phaser from 'phaser'
import type { ISkillHandler } from '../../../types'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { SkillService } from '../../../back_end/services'
import { PlayerEntity } from '../entities/PlayerEntity'
import { ProjectilePool } from '../pools/ProjectilePool'
import { TalismanFistSkill } from '../skills'

/**
 * ⚡ SkillSystem — ศูนย์กลางควบคุมและเชื่อมโยงระบบสกิลทั้งหมด (Skill Orchestrator & Dispatcher)
 * 
 * ยึดตามหลัก Single Responsibility & Clean Architecture:
 * 1. ตรวจจับคูลดาวน์สกิลผ่าน SkillService.tickCooldowns(dt) ทุกเฟรม
 * 2. เป็นทางผ่าน (Dispatcher) กระจายคำสั่งร่ายสกิลไปยัง Skill Handler แต่ละตัวตาม ID
 * 3. ไม่ฮาร์ดโค้ดตรรกะสกิลใดไว้ในตัวมันเอง (แต่ละสกิลอยู่ใน src/front_end/gameplay/skills/ อย่างเป็นเอกเทศ)
 * 4. รักษาประสิทธิภาพ 120 FPS Zero-GC
 */
export class SkillSystem {
  private scene: Phaser.Scene
  private player: PlayerEntity
  public readonly fistPool: ProjectilePool
  public isAutoAttackEnabled: boolean = true
  private targetProvider?: () => { x: number; y: number } | null

  // แผนที่จับคู่สกิล (Skill Registry Map: skillId -> ISkillHandler)
  private readonly skillHandlers: Map<number, ISkillHandler> = new Map()

  constructor(scene: Phaser.Scene, player: PlayerEntity) {
    this.scene = scene
    this.player = player

    // Projectile Pool สำหรับงานประชิด/หมัดอาคม
    this.fistPool = new ProjectilePool(scene, TEXTURE_KEYS.BULLET_FIST_VFX)

    // ลงทะเบียนสกิลเริ่มต้น: หมัดพันยันต์ (ID: 1)
    this.registerSkill(new TalismanFistSkill(scene, player, this.fistPool))

    // ตรวจสอบและให้สกิลเริ่มต้นถ้ายังไม่มี
    const owned = SkillService.getOwnedSkills()
    if (owned.length === 0) {
      SkillService.saveOwnedSkills([{ skillId: 1, level: 1 }])
      console.log('🥋 [SkillSystem] Equipped initial starter skill: หมัดพันยันต์ (Skill ID: 1)')
    }
  }

  /**
   * ลงทะเบียนสกิลเข้าสู่ระบบ
   */
  public registerSkill(handler: ISkillHandler): void {
    this.skillHandlers.set(handler.skillId, handler)
  }

  /**
   * ลูปอัปเดตประจำเฟรม (Zero-GC)
   */
  public update(deltaMs: number): void {
    // 1. ตรวจสอบคูลดาวน์จาก Back-End SkillService
    const deltaSec = deltaMs / 1000
    const readySkills = SkillService.tickCooldowns(deltaSec)

    // 2. ถ้ามีเป้าหมายและเปิด Auto-Attack สั่งร่ายสกิลที่พร้อมยิง
    if (this.isAutoAttackEnabled && readySkills.length > 0) {
      const target = this.targetProvider ? this.targetProvider() : null
      if (target) {
        for (let i = 0; i < readySkills.length; i++) {
          this.castSkill(readySkills[i], target.x, target.y)
        }
      }
    }

    // 3. อัปเดตการแสดงผล/ตำแหน่งของอาวุธประจำตัวของทุกสกิลที่ติดตั้งอยู่
    for (const handler of this.skillHandlers.values()) {
      handler.update(deltaMs)
    }

    // 4. อัปเดตกระสุนใน Pool
    this.fistPool.update(deltaMs)
  }

  /**
   * สั่งร่ายสกิลผ่าน ID กลางเพียงจุดเดียว (Unified Dispatcher)
   */
  public castSkill(skillId: number, targetX?: number, targetY?: number): void {
    const handler = this.skillHandlers.get(skillId)
    if (!handler) return

    // หาเลเวลปัจจุบันของสกิลนี้จาก session
    const owned = SkillService.getOwnedSkills()
    const found = owned.find((s) => s.skillId === skillId)
    const level = found ? found.level : 1

    // ส่งต่อให้ Skill Handler ประจำตัวจัดการตรรกะและแอนิเมชันของตัวเอง
    handler.cast({
      targetX,
      targetY,
      level,
    })
  }

  /**
   * สลับโหมดโจมตีอัตโนมัติ
   */
  public toggleAutoAttack(): boolean {
    this.isAutoAttackEnabled = !this.isAutoAttackEnabled
    return this.isAutoAttackEnabled
  }

  /**
   * กำหนด Provider สำหรับค้นหาตำแหน่งศัตรู
   */
  public setTargetProvider(provider: () => { x: number; y: number } | null): void {
    this.targetProvider = provider
  }

  /**
   * คืนทรัพยากรเมื่อปิดฉาก
   */
  public destroy(): void {
    for (const handler of this.skillHandlers.values()) {
      handler.destroy()
    }
    this.skillHandlers.clear()
  }
}
