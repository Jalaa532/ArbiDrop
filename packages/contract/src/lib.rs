#![cfg_attr(not(any(test, feature = "export-abi")), no_main)]
#![cfg_attr(not(any(test, feature = "export-abi")), no_std)]
#[macro_use]
extern crate alloc;

use alloc::vec::Vec;
use stylus_sdk::{
    alloy_primitives::{Address, U256},
    alloy_sol_types::{sol, SolError},
    call::transfer::transfer_eth,
    prelude::*,
};

// Events
sol! {
    event Mint(address indexed minter, uint256 indexed tokenId, uint256 phase);
}

// Errors
sol! {
    error PhaseClosed();
    error InsufficientPayment(uint256 required, uint256 sent);
    error ExceedsMaxPerWallet(uint256 allowed, uint256 minted);
    error NotAllowlisted(address caller);
    error MaxSupplyReached();
    error NotAuthorized();
    error ZeroAddress();
}

// Storage
sol_storage! {
    #[entrypoint]
    pub struct ArbiDrop {
        address contract_owner;
        uint256 start_timestamp;
        uint256 total_minted;
        uint256 max_supply;
        uint256[] remaining_token_ids;
        mapping(address => uint256) minted_counts;
        mapping(address => bool) allowlist;
        mapping(uint256 => address) owners;
        mapping(address => uint256) balances;
    }
}

#[public]
impl ArbiDrop {
    pub fn initialize(&mut self) {
        self.contract_owner.set(self.vm().msg_sender());
        let supply = U256::from(10u32);
        self.max_supply.set(supply);
        let mut i = U256::ZERO;
        while i < supply {
            self.remaining_token_ids.push(i);
            i += U256::ONE;
        }
    }

    fn only_owner(&self) -> Result<(), Vec<u8>> {
        if self.vm().msg_sender() != self.contract_owner.get() {
            return Err(NotAuthorized {}.abi_encode());
        }
        Ok(())
    }

    pub fn set_start_timestamp(&mut self, ts: U256) -> Result<(), Vec<u8>> {
        self.only_owner()?;
        self.start_timestamp.set(ts);
        Ok(())
    }

    pub fn add_to_allowlist(&mut self, addr: Address) -> Result<(), Vec<u8>> {
        self.only_owner()?;
        self.allowlist.setter(addr).set(true);
        Ok(())
    }

    pub fn withdraw(&mut self, to: Address, amount: U256) -> Result<(), Vec<u8>> {
        self.only_owner()?;
        if to == Address::ZERO {
            return Err(ZeroAddress {}.abi_encode());
        }
        transfer_eth(self.vm(), to, amount)?;
        Ok(())
    }

    pub fn current_phase(&self) -> U256 {
        let start = self.start_timestamp.get().to::<u64>();
        if start == 0 {
            return U256::ZERO;
        }
        let now = self.vm().block_timestamp();
        if now < start {
            return U256::ZERO;
        }
        let elapsed = now - start;
        if elapsed < 900 {
            U256::ONE
        } else if elapsed < 2700 {
            U256::from(2u8)
        } else {
            U256::ZERO
        }
    }

    #[payable]
    pub fn mint(&mut self) -> Result<U256, Vec<u8>> {
        let phase = self.current_phase();
        if phase == U256::ZERO {
            return Err(PhaseClosed {}.abi_encode());
        }

        if self.remaining_token_ids.len() == 0 {
            return Err(MaxSupplyReached {}.abi_encode());
        }

        let price = U256::from(1_000_000_000_000u128);
        let sent = self.vm().msg_value();
        if sent < price {
            return Err(InsufficientPayment { required: price, sent }.abi_encode());
        }

        let caller = self.vm().msg_sender();
        if phase == U256::ONE && !self.allowlist.get(caller) {
            return Err(NotAllowlisted { caller }.abi_encode());
        }

        let minted = self.minted_counts.get(caller);
        let allowed = if phase == U256::ONE { U256::from(2u8) } else { U256::ONE };
        if minted >= allowed {
            return Err(ExceedsMaxPerWallet { allowed, minted }.abi_encode());
        }

        let pool_len = self.remaining_token_ids.len();
        let rand_idx = (self.vm().block_timestamp() as usize) % pool_len;
        let token_id = self.remaining_token_ids.get(rand_idx).unwrap_or_default();
        let last_id = self.remaining_token_ids.get(pool_len - 1).unwrap_or_default();
        self.remaining_token_ids.setter(rand_idx).unwrap().set(last_id);
        self.remaining_token_ids.pop();

        self.owners.setter(token_id).set(caller);
        let bal = self.balances.get(caller);
        self.balances.setter(caller).set(bal + U256::ONE);
        self.total_minted.set(self.total_minted.get() + U256::ONE);
        self.minted_counts.setter(caller).set(minted + U256::ONE);

        self.vm().log(Mint { minter: caller, tokenId: token_id, phase });

        Ok(token_id)
    }

    pub fn owner_of(&self, token_id: U256) -> Address {
        self.owners.get(token_id)
    }

    pub fn balance_of(&self, owner: Address) -> U256 {
        self.balances.get(owner)
    }

    pub fn total_supply(&self) -> U256 {
        self.total_minted.get()
    }

    pub fn max_supply(&self) -> U256 {
        self.max_supply.get()
    }

    pub fn is_allowlisted(&self, addr: Address) -> bool {
        self.allowlist.get(addr)
    }

    pub fn minted_by(&self, addr: Address) -> U256 {
        self.minted_counts.get(addr)
    }

    pub fn drop_start_time(&self) -> U256 {
        self.start_timestamp.get()
    }
}
